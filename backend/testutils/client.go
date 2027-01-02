package testutils

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/pocketbase/pocketbase/apis"
	"github.com/pocketbase/pocketbase/core"
	"github.com/pocketbase/pocketbase/tests"
)

type Env struct {
	T   testing.TB
	App *tests.TestApp
	mux http.Handler
}

type User struct{ ID, Token string }

func NewEnv(t testing.TB) *Env {
	t.Helper()
	t.Setenv("LIVEKIT_API_KEY", "testkey")
	t.Setenv("LIVEKIT_API_SECRET", "testsecret-testsecret-testsecret")
	t.Setenv("LIVEKIT_URL", "ws://localhost:7881")

	env := &Env{T: t, App: NewApp(t)}
	t.Cleanup(env.App.Cleanup)

	router, err := apis.NewRouter(env.App)
	if err != nil {
		t.Fatal(err)
	}

	event := &core.ServeEvent{App: env.App, Router: router}
	err = env.App.OnServe().Trigger(event, func(e *core.ServeEvent) error {
		env.mux, err = e.Router.BuildMux()
		return err
	})

	if err != nil {
		t.Fatal(err)
	}
	return env
}

func (e *Env) Do(u *User, method, path string, body any) (int, map[string]any) {
	e.T.Helper()
	payload, err := json.Marshal(body)
	if err != nil {
		e.T.Fatal(err)
	}

	req := httptest.NewRequest(method, path, bytes.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	if u != nil {
		req.Header.Set("Authorization", u.Token)
	}

	res := httptest.NewRecorder()
	e.mux.ServeHTTP(res, req)

	data := map[string]any{}
	if res.Body.Len() > 0 {
		if err := json.Unmarshal(res.Body.Bytes(), &data); err != nil {
			e.T.Fatal(err)
		}
	}

	return res.Code, data
}

func (e *Env) Must(u *User, method, path string, body any) map[string]any {
	e.T.Helper()

	status, data := e.Do(u, method, path, body)
	if status >= 300 {
		e.T.Fatalf("%s %s: %d %v", method, path, status, data)
	}

	return data
}

func (e *Env) Expect(want int, u *User, method, path string, body any) {
	e.T.Helper()

	status, data := e.Do(u, method, path, body)
	if status != want {
		e.T.Fatalf("%s %s: got %d, want %d: %v", method, path, status, want, data)
	}
}

func (e *Env) GetList(u *User, path string) []map[string]any {
	e.T.Helper()
	req := httptest.NewRequest(http.MethodGet, path, nil)
	req.Header.Set("Authorization", u.Token)
	res := httptest.NewRecorder()
	e.mux.ServeHTTP(res, req)

	if res.Code != http.StatusOK {
		e.T.Fatalf("GET %s: %d %s", path, res.Code, res.Body)
	}
	var items []map[string]any
	if err := json.Unmarshal(res.Body.Bytes(), &items); err != nil {
		e.T.Fatal(err)
	}
	return items
}
