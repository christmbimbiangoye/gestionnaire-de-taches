<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_inscription_connexion_et_deconnexion(): void
    {
        $data = ['name' => 'Awa', 'email' => 'awa@test.com', 'password' => 'Secret123', 'password_confirmation' => 'Secret123'];

        $token = $this->postJson('/api/register', $data)->assertCreated()->json('token');
        $this->postJson('/api/login', ['email' => 'awa@test.com', 'password' => 'faux'])->assertUnauthorized();
        $this->postJson('/api/login', ['email' => 'awa@test.com', 'password' => 'Secret123'])->assertOk();
        $this->withToken($token)->postJson('/api/logout')->assertNoContent();
    }

    public function test_les_routes_sont_protegees(): void
    {
        $this->get('/api/tasks')->assertUnauthorized();
    }

    public function test_cycle_complet_d_une_tache(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/tasks', [])->assertUnprocessable();
        $id = $this->postJson('/api/tasks', ['title' => 'Réviser'])
            ->assertCreated()->assertJsonPath('status', 'a_faire')->json('id');

        $this->getJson('/api/tasks')->assertOk()->assertJsonCount(1);
        $this->getJson("/api/tasks/$id")->assertOk();
        $this->putJson("/api/tasks/$id", ['title' => 'Réviser PHP'])->assertOk();
        $this->patchJson("/api/tasks/$id/status", ['status' => 'terminee'])->assertOk();
        $this->deleteJson("/api/tasks/$id")->assertNoContent();
        $this->getJson("/api/tasks/$id")->assertNotFound();
    }

    public function test_un_utilisateur_ne_touche_pas_aux_taches_d_un_autre(): void
    {
        $task = User::factory()->create()->tasks()->create(['title' => 'Privée']);

        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/tasks')->assertJsonCount(0);
        $this->getJson("/api/tasks/{$task->id}")->assertForbidden();
        $this->patchJson("/api/tasks/{$task->id}/status", ['status' => 'terminee'])->assertForbidden();
        $this->deleteJson("/api/tasks/{$task->id}")->assertForbidden();
    }
}
