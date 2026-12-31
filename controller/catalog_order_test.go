package controller

import (
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestCatalogOrder(t *testing.T) {
	vendors := []model.PricingVendor{{ID: 2, Name: "B"}, {ID: -1, Name: "A"}, {ID: 3, Name: "C"}}
	products := []model.Pricing{
		{VendorID: 2, EnableGroup: []string{"shared", "private"}},
		{VendorID: -1, EnableGroup: []string{"all"}},
		{VendorID: 2, EnableGroup: []string{"shared"}},
		{EnableGroup: []string{"shared"}},
	}
	admin := catalogFor(products, vendors, map[string]string{"shared": "", "private": "", "auto": ""})
	order := admin.resolve(catalogOrder{
		Top: []int{2}, Series: []int{-1, 2}, Hidden: []int{3, 2}, Follow: true,
		Groups: map[int][]string{-1: {"shared", "private"}},
	}, true)
	assert.Equal(t, []int{2, -1, 3}, order.Top)
	assert.Equal(t, []int{-1, 2, 0}, order.Series)
	assert.Equal(t, []string{"shared", "private"}, order.Groups[-1])
	assert.Equal(t, []string{"private", "shared"}, order.Groups[2])
	raw, err := common.Marshal(order)
	require.NoError(t, err)
	var restored catalogOrder
	require.NoError(t, common.Unmarshal(raw, &restored))
	require.Equal(t, restored, admin.resolve(restored, true))

	public := catalogFor(products, vendors, map[string]string{"shared": ""}).resolve(restored, false)
	assert.Equal(t, []int{2, -1}, public.Top)
	assert.Equal(t, []int{2}, public.Hidden)
	assert.Equal(t, []int{-1, 2, 0}, public.Series)
	assert.Equal(t, map[int][]string{-1: {"shared"}, 2: {"shared"}, 0: {"shared"}}, public.Groups)
	assert.True(t, public.Follow)
	restored.Groups[0] = []string{"private"}
	assert.NotEqual(t, restored, admin.resolve(restored, true))
}
