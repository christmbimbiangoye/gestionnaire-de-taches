<?php

namespace App\Http\Controllers;

use App\Http\Requests\IndexTaskRequest;
use App\Http\Requests\TaskRequest;
use App\Http\Requests\TaskStatusRequest;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class TaskController extends Controller
{
    public function index(IndexTaskRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = $request->user()->tasks()->latest();

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['priority'])) {
            $query->where('priority', $filters['priority']);
        }
        if (isset($filters['q'])) {
            $query->where('title', 'like', '%'.addcslashes($filters['q'], '%_\\').'%');
        }

        return response()->json($query->get());
    }

    public function store(TaskRequest $request): JsonResponse
    {
        $task = $request->user()->tasks()->create($request->validated());

        return response()->json($task->refresh(), 201);
    }

    public function show(Task $task): JsonResponse
    {
        Gate::authorize('view', $task);

        return response()->json($task);
    }

    public function update(TaskRequest $request, Task $task): JsonResponse
    {
        Gate::authorize('update', $task);
        $task->update($request->validated());

        return response()->json($task);
    }

    public function updateStatus(TaskStatusRequest $request, Task $task): JsonResponse
    {
        Gate::authorize('update', $task);
        $task->update($request->validated());

        return response()->json($task);
    }

    public function destroy(Task $task): Response
    {
        Gate::authorize('delete', $task);
        $task->delete();

        return response()->noContent();
    }
}