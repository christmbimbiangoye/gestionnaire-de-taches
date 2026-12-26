<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        // Le mot de passe est haché automatiquement (cast "hashed" du modèle).
        $user = User::create($request->validated());

        return $this->respondWithToken($user, 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        if (! $user || ! Hash::check($request->validated('password'), $user->password)) {
            return response()->json(['message' => 'Identifiants incorrects.'], 401);
        }

        return $this->respondWithToken($user, 200);
    }

    public function logout(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }

    private function respondWithToken(User $user, int $code): JsonResponse
    {
        $token = $user->createToken('api', ['*'], now()->addDay())->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token], $code);
    }
}
