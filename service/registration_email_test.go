package service

import (
	"errors"
	"fmt"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/alicebob/miniredis/v2"
	"github.com/go-redis/redis/v8"
	"github.com/stretchr/testify/require"
)

func TestRegistrationCode(t *testing.T) {
	for _, shared := range []bool{false, true} {
		t.Run(fmt.Sprintf("redis-%t", shared), func(t *testing.T) {
			before, client := common.RedisEnabled, common.RDB
			common.RedisEnabled = shared
			t.Cleanup(func() { common.RedisEnabled, common.RDB = before, client })
			if shared {
				server := miniredis.RunT(t)
				common.RDB = redis.NewClient(&redis.Options{Addr: server.Addr()})
				t.Cleanup(func() { _ = common.RDB.Close() })
			}
			ctx := t.Context()
			email := "code@example.test"
			key := registrationKey(email)
			t.Cleanup(func() {
				registrationMemory.Lock()
				defer registrationMemory.Unlock()
				delete(registrationMemory.entries, key)
			})
			var code string
			deliver := func(value string) error {
				code = value
				require.Regexp(t, "^[0-9]{6}$", value)
				require.ErrorIs(t, ConsumeRegistrationCode(ctx, email, value), ErrRegistrationCode)
				return nil
			}
			require.ErrorIs(t, SendRegistrationCode(ctx, email, func(value string) error { code = value; return errors.New("smtp failed") }), ErrEmailBindingDelivery)
			require.ErrorIs(t, ConsumeRegistrationCode(ctx, email, code), ErrRegistrationCode)
			require.NoError(t, SendRegistrationCode(ctx, email, deliver))
			require.ErrorIs(t, SendRegistrationCode(ctx, email, deliver), ErrRegistrationCooldown)
			require.ErrorIs(t, ConsumeRegistrationCode(ctx, "other@example.test", code), ErrRegistrationCode)
			wrong := "000000"
			if code == wrong {
				wrong = "111111"
			}
			for range registrationMaxAttempts {
				require.ErrorIs(t, ConsumeRegistrationCode(ctx, email, wrong), ErrRegistrationCode)
			}
			require.ErrorIs(t, ConsumeRegistrationCode(ctx, email, code), ErrRegistrationCode)
			require.NoError(t, updateRegistration(ctx, key, func(entry *registrationChallenge) error {
				entry.RetryAt = 0
				return nil
			}))
			require.NoError(t, SendRegistrationCode(ctx, email, deliver))
			require.NoError(t, updateRegistration(ctx, key, func(entry *registrationChallenge) error {
				require.True(t, entry.Attempts == 0 && entry.Digest != code && !strings.Contains(key, email))
				entry.ExpiresAt = time.Now().Add(-time.Minute).UnixMilli()
				entry.RetryAt = 0
				return nil
			}))
			require.ErrorIs(t, ConsumeRegistrationCode(ctx, email, code), ErrRegistrationCode)
			require.NoError(t, SendRegistrationCode(ctx, email, deliver))
			var successes atomic.Int32
			var wg sync.WaitGroup
			for range 12 {
				wg.Go(func() {
					if ConsumeRegistrationCode(ctx, email, code) == nil {
						successes.Add(1)
					}
				})
			}
			wg.Wait()
			require.EqualValues(t, 1, successes.Load())
			require.ErrorIs(t, ConsumeRegistrationCode(ctx, email, code), ErrRegistrationCode)
		})
	}
}
