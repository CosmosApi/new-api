package controller

import (
	"cmp"
	"maps"
	"net/http"
	"reflect"
	"slices"
	"strings"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/setting"
	"github.com/QuantumNous/new-api/setting/ratio_setting"
	"github.com/gin-gonic/gin"
)

const catalogOrderKey = "PricingCatalogOrder"

type catalogOrder struct {
	Top    []int            `json:"top"`
	Series []int            `json:"series"`
	Groups map[int][]string `json:"groups"`
	Hidden []int            `json:"hidden"`
	Follow bool             `json:"follow"`
}

type catalogIndex struct {
	vendors map[int]model.PricingVendor
	counts  map[int]int
	groups  map[int]map[string]bool
}

func savedCatalogOrder() catalogOrder {
	common.OptionMapRWMutex.RLock()
	value := common.OptionMap[catalogOrderKey]
	common.OptionMapRWMutex.RUnlock()
	var order catalogOrder
	if value != "" && common.UnmarshalJsonStr(value, &order) != nil {
		return catalogOrder{}
	}
	return order
}

// Build from the caller's accessible models and groups. An order is only a
// preference, never a source of membership or a way to publish private names.
func catalogFor(pricing []model.Pricing, vendors []model.PricingVendor, usable map[string]string) catalogIndex {
	index := catalogIndex{map[int]model.PricingVendor{}, map[int]int{}, map[int]map[string]bool{}}
	for _, vendor := range vendors {
		index.vendors[vendor.ID] = vendor
	}
	for _, item := range pricing {
		id := item.VendorID
		if _, ok := index.vendors[id]; !ok {
			id = 0 // The unassigned series has no top vendor button.
		}
		index.counts[id]++
		names := item.EnableGroup
		if slices.Contains(names, "all") {
			names = slices.Collect(maps.Keys(usable))
		}
		for _, name := range names {
			if _, ok := usable[name]; !ok || name == "" || name == "auto" {
				continue
			}
			if index.groups[id] == nil {
				index.groups[id] = map[string]bool{}
			}
			index.groups[id][name] = true
		}
	}
	return index
}

// Entries not yet configured follow the saved entries in deterministic order.
func preferredOrder[T comparable](available, priority []T) []T {
	rank := make(map[T]int, len(priority))
	for i, key := range priority {
		rank[key] = i
	}
	slices.SortStableFunc(available, func(a, b T) int {
		i, okA := rank[a]
		j, okB := rank[b]
		if okA != okB {
			if okA {
				return -1
			}
			return 1
		}
		return cmp.Compare(i, j)
	})
	return available
}

func (index catalogIndex) resolve(saved catalogOrder, admin bool) catalogOrder {
	order := catalogOrder{Top: []int{}, Series: []int{}, Groups: map[int][]string{}, Hidden: []int{}, Follow: saved.Follow}
	ids := slices.Sorted(maps.Keys(index.vendors))
	slices.SortStableFunc(ids, func(a, b int) int {
		return strings.Compare(index.vendors[a].Name, index.vendors[b].Name)
	})
	for _, id := range ids {
		if admin || index.counts[id] > 0 {
			order.Top = append(order.Top, id)
		}
	}
	for _, id := range append(ids, 0) {
		if len(index.groups[id]) == 0 {
			continue
		}
		order.Series = append(order.Series, id)
		order.Groups[id] = preferredOrder(slices.Sorted(maps.Keys(index.groups[id])), saved.Groups[id])
	}
	order.Top = preferredOrder(order.Top, saved.Top)
	order.Series = preferredOrder(order.Series, saved.Series)
	seen := map[int]bool{}
	for _, id := range saved.Hidden {
		if !seen[id] && slices.Contains(order.Top, id) {
			order.Hidden = append(order.Hidden, id)
			seen[id] = true
		}
	}
	return order
}

func adminCatalog() (catalogIndex, map[string]float64) {
	ratios := ratio_setting.GetGroupRatioCopy()
	usable := setting.GetUserUsableGroupsCopy()
	for group := range ratios {
		usable[group] = ""
	}
	for _, special := range ratio_setting.GetGroupRatioSetting().GroupSpecialUsableGroup.ReadAll() {
		for group := range special {
			if !strings.HasPrefix(group, "-:") {
				usable[strings.TrimPrefix(group, "+:")] = ""
			}
		}
	}
	return catalogFor(model.GetPricing(), model.GetVendors(), usable), ratios
}

func GetCatalogOrder(c *gin.Context) {
	index, ratios := adminCatalog()
	common.ApiSuccess(c, gin.H{
		"order":   index.resolve(savedCatalogOrder(), true),
		"vendors": index.vendors,
		"counts":  index.counts,
		"ratios":  ratios,
	})
}

func UpdateCatalogOrder(c *gin.Context) {
	var order catalogOrder
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 1<<20)
	if err := common.DecodeJson(c.Request.Body, &order); err != nil {
		common.ApiErrorT(c, "Invalid parameters")
		return
	}
	index, _ := adminCatalog()
	// Reject duplicates, moved groups and stale catalog membership on save.
	if !reflect.DeepEqual(index.resolve(order, true), order) {
		common.ApiErrorT(c, "Vendor data changed. Preview again before applying.")
		return
	}
	value, err := common.Marshal(order)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	if err := model.UpdateOptionsBulk(map[string]string{catalogOrderKey: string(value)}); err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, order)
}
