<?php

use App\Models\Guest;
use App\Models\InvitationSetting;
use App\Models\User;
use App\Support\GuestAccess;
use App\Support\InvitationAssets;
use Illuminate\Support\Env;
use Illuminate\Support\Facades\Vite;

/**
 * Boot a fresh application instance with temporary environment variables
 * and always restore the original environment afterward.
 *
 * @param  array<string, string|null>  $overrides
 */
function withTemporaryEnvironment(array $overrides, callable $callback): void
{
    $original = [];

    foreach ($overrides as $key => $value) {
        $original[$key] = [
            'getenv' => getenv($key),
            'env_exists' => array_key_exists($key, $_ENV),
            'env' => $_ENV[$key] ?? null,
            'server_exists' => array_key_exists($key, $_SERVER),
            'server' => $_SERVER[$key] ?? null,
        ];

        if ($value === null) {
            putenv($key);
            unset($_ENV[$key], $_SERVER[$key]);
        } else {
            putenv("{$key}={$value}");
            $_ENV[$key] = $value;
            $_SERVER[$key] = $value;
        }
    }

    Env::enablePutenv();

    try {
        $callback();
    } finally {
        foreach ($original as $key => $state) {
            if ($state['getenv'] === false) {
                putenv($key);
            } else {
                putenv("{$key}={$state['getenv']}");
            }

            if ($state['env_exists']) {
                $_ENV[$key] = $state['env'];
            } else {
                unset($_ENV[$key]);
            }

            if ($state['server_exists']) {
                $_SERVER[$key] = $state['server'];
            } else {
                unset($_SERVER[$key]);
            }
        }

        Env::enablePutenv();
    }
}

test('subpath deployment registers prefixed routes, root redirect, JSON API errors, assets, and session isolation', function () {
    withTemporaryEnvironment([
        'APP_URL' => 'https://undangan.titipmoment.id',
        'APP_PATH_PREFIX' => 'agis-febri',
        'ASSET_URL' => '',
        'SESSION_PATH' => '',
        'SESSION_COOKIE' => '',
    ], function () {
        $this->refreshApplication();

        expect(config('app.path_prefix'))->toBe('agis-febri')
            ->and(config('app.asset_url'))->toBe('https://undangan.titipmoment.id/agis-febri')
            ->and(config('filesystems.disks.public.url'))->toBe('https://undangan.titipmoment.id/agis-febri/storage')
            ->and(config('fortify.prefix'))->toBe('agis-febri')
            ->and(config('fortify.home'))->toBe('/agis-febri/dashboard')
            ->and(config('session.path'))->toBe('/agis-febri')
            ->and(config('session.cookie'))->toBe('agis-febri-session');

        expect(route('home', absolute: false))->toBe('/agis-febri')
            ->and(route('login', absolute: false))->toBe('/agis-febri/login')
            ->and(route('dashboard', absolute: false))->toBe('/agis-febri/dashboard')
            ->and(route('undangan', ['to' => 'zainur'], absolute: false))->toBe('/agis-febri/mengundang?to=zainur')
            ->and(route('api.rsvp.index', absolute: false))->toBe('/agis-febri/api/rsvp')
            ->and(route('profile.edit', absolute: false))->toBe('/agis-febri/settings/profile');

        $this->get('/agis-febri')->assertRedirect('/agis-febri/login');
        $this->get('/agis-febri/login')->assertOk();

        // Prefixed API routes render JSON exceptions even without Accept: application/json.
        $this->get('/agis-febri/api/rsvp?to=slug-tidak-ada')
            ->assertNotFound()
            ->assertHeader('content-type', 'application/json');

        // Production Vite asset URLs are isolated under /agis-febri/build/.
        Vite::useHotFile(storage_path('framework/testing-no-hot'));

        expect(InvitationAssets::shareImageUrl())
            ->toStartWith('https://undangan.titipmoment.id/agis-febri/build/assets/')
            ->and(InvitationAssets::styleUrls()['style'])
            ->toStartWith('https://undangan.titipmoment.id/agis-febri/build/assets/');
    });

    $this->refreshApplication();
});

test('explicit ASSET_URL and SESSION_PATH overrides take precedence under subpath prefix', function () {
    withTemporaryEnvironment([
        'APP_URL' => 'https://undangan.titipmoment.id',
        'APP_PATH_PREFIX' => 'agis-febri',
        'ASSET_URL' => 'https://cdn.titipmoment.id/agis-febri',
        'SESSION_PATH' => '/custom-path',
        'SESSION_COOKIE' => 'custom-agis-session',
    ], function () {
        $this->refreshApplication();

        expect(config('app.asset_url'))->toBe('https://cdn.titipmoment.id/agis-febri')
            ->and(config('session.path'))->toBe('/custom-path')
            ->and(config('session.cookie'))->toBe('custom-agis-session');
    });

    $this->refreshApplication();
});

test('guest access cookie is scoped to the subpath session path and namespaced per prefix', function () {
    InvitationSetting::query()->delete();

    config([
        'app.path_prefix' => 'agis-febri',
        'session.path' => '/agis-febri',
    ]);

    $guest = Guest::factory()->create(['name' => 'Ibu Sari']);
    InvitationSetting::factory()->create(['id' => 1, 'access_enabled' => true]);

    $access = app(GuestAccess::class);
    $expectedCookieName = "agis_febri_invitation_guest_{$guest->id}";

    expect($access->cookieName($guest))->toBe($expectedCookieName);

    $response = $this->post(route('undangan.claim'), ['guest_slug' => $guest->slug])
        ->assertRedirect(route('undangan', ['to' => $guest->slug, 'open' => 1]));

    $cookie = $response->getCookie($expectedCookieName);

    expect($cookie)->not->toBeNull()
        ->and($cookie?->getPath())->toBe('/agis-febri')
        ->and($response->getCookie("invitation_guest_{$guest->id}"))->toBeNull();

    // Unprefixed cookie from another invitation does not grant access.
    $this->withCookie("invitation_guest_{$guest->id}", (string) $cookie?->getValue())
        ->get(route('undangan', ['to' => $guest->slug]))
        ->assertInertia(fn ($page) => $page->component('undangan/access'));

    // Prefixed cookie grants access.
    $this->withCookie($expectedCookieName, (string) $cookie?->getValue())
        ->get(route('undangan', ['to' => $guest->slug]))
        ->assertInertia(fn ($page) => $page->component('undangan/index'));
});

test('deleting profile redirects to the prefixed home route under subpath deployment', function () {
    withTemporaryEnvironment([
        'APP_URL' => 'https://undangan.titipmoment.id',
        'APP_PATH_PREFIX' => 'agis-febri',
    ], function () {
        $this->refreshApplication();

        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->delete('/agis-febri/settings/profile', [
                'password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('https://undangan.titipmoment.id/agis-febri');

        $this->assertGuest();
        expect($user->fresh())->toBeNull();
    });

    $this->refreshApplication();
});
