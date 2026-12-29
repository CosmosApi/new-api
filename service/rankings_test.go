package service

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestRankingTodayUsesBeijingHoursAcrossNewYear(t *testing.T) {
	config, err := rankingConfig("today")
	require.NoError(t, err)
	// 02:31 on Jan 1 in Beijing, still Dec 31 on a UTC host.
	now := time.Date(2026, 12, 31, 18, 31, 0, 0, time.UTC)
	start, end := rankingTimeRange(config, now)
	assert.Equal(t, "2026-12-31T16:00:00Z", rankingBucketTs(start))
	assert.Equal(t, now.Unix(), end)
	previousStart, previousEnd := previousRankingTimeRange(config, start, end)
	assert.Equal(t, "2026-12-30T16:00:00Z", rankingBucketTs(previousStart))
	assert.Equal(t, "2026-12-30T18:31:00Z", rankingBucketTs(previousEnd))
	assert.Equal(t, []RankingHourBucket{
		{Ts: "2026-12-31T16:00:00Z", Label: "00:00"},
		{Ts: "2026-12-31T17:00:00Z", Label: "01:00"},
		{Ts: "2026-12-31T18:00:00Z", Label: "02:00"},
	}, rankingHourlyBuckets(config, start, end))
}

func TestRankingTodayResetsAtBeijingMidnight(t *testing.T) {
	config, err := rankingConfig("today")
	require.NoError(t, err)
	midnight := time.Date(2026, 12, 31, 16, 0, 0, 0, time.UTC)
	before := midnight.Add(-time.Second)
	start, end := rankingTimeRange(config, before)
	assert.Len(t, rankingHourlyBuckets(config, start, end), 24)
	assert.Equal(t, midnight, rankingCacheExpiry(config, before))
	start, end = rankingTimeRange(config, midnight)
	assert.Equal(t, []RankingHourBucket{{Ts: "2026-12-31T16:00:00Z", Label: "00:00"}}, rankingHourlyBuckets(config, start, end))
}

func TestRankingWeekKeepsRollingWindow(t *testing.T) {
	config, err := rankingConfig("week")
	require.NoError(t, err)
	now := time.Date(2026, 12, 31, 18, 31, 0, 0, time.UTC)
	start, end := rankingTimeRange(config, now)
	assert.Equal(t, "2026-12-24T18:31:00Z", rankingBucketTs(start))
	assert.Equal(t, now.Unix(), end)
	previousStart, previousEnd := previousRankingTimeRange(config, start, end)
	assert.Equal(t, "2026-12-17T18:31:00Z", rankingBucketTs(previousStart))
	assert.Equal(t, start-1, previousEnd)
	assert.Nil(t, rankingHourlyBuckets(config, start, end))
}
