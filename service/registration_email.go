package service

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"errors"
	"fmt"
	"math/big"
	"sync"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/go-redis/redis/v8"
)

const (
	RegistrationCodeTTL     = 5 * time.Minute
	registrationResendDelay = time.Minute
	registrationMaxAttempts = 5
)

var (
	ErrRegistrationCooldown = errors.New("registration code requested too recently")
	ErrRegistrationCode     = errors.New("invalid registration code")
)

type registrationChallenge struct {
	Digest    string
	Pending   bool
	Attempts  int
	RetryAt   int64
	ExpiresAt int64
}

var registrationMemory = struct {
	sync.Mutex
	entries map[string]registrationChallenge
}{entries: make(map[string]registrationChallenge)}

// A keyed digest keeps both addresses and short codes out of the cache. Use a
// separate namespace from password reset, sign-in and account email binding.
func registrationKey(email string) string {
	return "signup:v1:" + common.GenerateHMACWithKey([]byte(common.SessionSecret), "address:"+email)
}

func registrationDigest(email, code string) string {
	return common.GenerateHMACWithKey([]byte(common.SessionSecret), "signup:v1:"+email+"\x00"+code)
}

// Serialize each transition, including failed attempts, across instances. A
// Redis failure must not silently create a second, process-local challenge.
func updateRegistration(ctx context.Context, key string, change func(*registrationChallenge) error) error {
	if !common.RedisEnabled {
		registrationMemory.Lock()
		defer registrationMemory.Unlock()
		entry := registrationMemory.entries[key]
		if err := change(&entry); err != nil {
			return err
		}
		if entry.ExpiresAt == 0 {
			delete(registrationMemory.entries, key)
			return nil
		}
		if registrationMemory.entries[key].ExpiresAt != entry.ExpiresAt {
			expiry := entry.ExpiresAt
			time.AfterFunc(time.Until(time.UnixMilli(expiry)), func() {
				registrationMemory.Lock()
				defer registrationMemory.Unlock()
				if registrationMemory.entries[key].ExpiresAt == expiry {
					delete(registrationMemory.entries, key)
				}
			})
		}
		registrationMemory.entries[key] = entry
		return nil
	}

	if common.RDB == nil {
		return ErrRegistrationCode
	}
	for range registrationMaxAttempts + 1 {
		err := common.RDB.Watch(ctx, func(tx *redis.Tx) error {
			var entry registrationChallenge
			data, err := tx.Get(ctx, key).Bytes()
			if err != nil && err != redis.Nil {
				return err
			}
			if err == nil {
				if err := common.Unmarshal(data, &entry); err != nil {
					return err
				}
			}
			if err := change(&entry); err != nil {
				return err
			}
			data, err = common.Marshal(entry)
			if err != nil {
				return err
			}
			_, err = tx.TxPipelined(ctx, func(pipe redis.Pipeliner) error {
				if ttl := time.Until(time.UnixMilli(entry.ExpiresAt)); ttl > 0 {
					pipe.Set(ctx, key, data, ttl)
				} else {
					pipe.Del(ctx, key)
				}
				return nil
			})
			return err
		}, key)
		if err != redis.TxFailedErr {
			return err
		}
	}
	return redis.TxFailedErr
}

// Reserve before contacting SMTP. Only a successful delivery can activate a
// code, and a late SMTP response cannot overwrite a newer reservation.
func SendRegistrationCode(ctx context.Context, email string, deliver func(string) error) error {
	number, err := rand.Int(rand.Reader, big.NewInt(1_000_000))
	if err != nil {
		return err
	}
	code := fmt.Sprintf("%06d", number.Int64())
	key := registrationKey(email)
	now := time.Now()
	reservation := registrationChallenge{
		Digest: registrationDigest(email, code), Pending: true,
		RetryAt:   now.Add(registrationResendDelay).UnixMilli(),
		ExpiresAt: now.Add(RegistrationCodeTTL).UnixMilli(),
	}
	if err := updateRegistration(ctx, key, func(entry *registrationChallenge) error {
		if entry.RetryAt > now.UnixMilli() {
			return ErrRegistrationCooldown
		}
		*entry = reservation
		return nil
	}); err != nil {
		return err
	}
	deliveryErr := deliver(code)
	err = updateRegistration(ctx, key, func(entry *registrationChallenge) error {
		if *entry != reservation || entry.ExpiresAt <= time.Now().UnixMilli() {
			return ErrRegistrationCode
		}
		if deliveryErr != nil {
			*entry = registrationChallenge{}
		} else {
			entry.Pending = false
		}
		return nil
	})
	if deliveryErr != nil {
		return ErrEmailBindingDelivery
	}
	return err
}

func ConsumeRegistrationCode(ctx context.Context, email, code string) error {
	if len(code) != 6 {
		return ErrRegistrationCode
	}
	digest := registrationDigest(email, code)
	var valid bool
	err := updateRegistration(ctx, registrationKey(email), func(entry *registrationChallenge) error {
		if entry.Pending || entry.ExpiresAt <= time.Now().UnixMilli() || entry.Attempts >= registrationMaxAttempts {
			return ErrRegistrationCode
		}
		valid = hmac.Equal([]byte(entry.Digest), []byte(digest))
		if valid {
			*entry = registrationChallenge{}
		} else {
			entry.Attempts++
		}
		return nil
	})
	if err != nil {
		return err
	}
	if !valid {
		return ErrRegistrationCode
	}
	return nil
}
