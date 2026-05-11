"""
==============================================
  Todo App - Flask Backend (REST API)
==============================================
  A simple Flask server that provides REST API
  endpoints for managing todo tasks.

  Data is stored in a JSON file (tasks.json)
  so tasks persist between server restarts.
==============================================
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
from datetime import datetime

# ── Initialize Flask App ──────────────────────
app = Flask(__name__)

# Enable CORS so our frontend can talk to this backend
# (even when running on different ports)
CORS(app)

# ── Data Storage Setup ────────────────────────
# We'll store tasks in a simple JSON file
DATA_FILE = os.path.join(os.path.dirname(__file__), "tasks.json")


def load_tasks():
    """
    Load tasks from the JSON file.
    If the file doesn't exist yet, return an empty list.
    """
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r") as f:
            return json.load(f)
    return []


def save_tasks(tasks):
    """
    Save the current tasks list to the JSON file.
    This ensures data persists even after server restart.
    """
    with open(DATA_FILE, "w") as f:
        json.dump(tasks, f, indent=2)


def get_next_id(tasks):
    """
    Generate the next unique ID for a new task.
    Simply finds the max existing ID and adds 1.
    """
    if not tasks:
        return 1
    return max(task["id"] for task in tasks) + 1


# ══════════════════════════════════════════════
#  API ENDPOINTS (Routes)
# ══════════════════════════════════════════════


@app.route("/")
def home():
    """
    Root endpoint - just a welcome message to confirm
    the server is running.
    """
    return jsonify({
        "message": "Todo API is running!",
        "endpoints": {
            "GET /tasks": "Get all tasks",
            "POST /tasks": "Add a new task",
            "PUT /tasks/<id>": "Update a task",
            "DELETE /tasks/<id>": "Delete a task",
        }
    })


# ── GET /tasks ────────────────────────────────
@app.route("/tasks", methods=["GET"])
def get_tasks():
    """
    Get all tasks.
    Returns a JSON array of all task objects.
    """
    tasks = load_tasks()
    return jsonify(tasks), 200


# ── POST /tasks ───────────────────────────────
@app.route("/tasks", methods=["POST"])
def add_task():
    """
    Add a new task.

    Expects JSON body:
    {
        "title": "Your task title here"
    }

    Returns the newly created task object.
    """
    # Get the JSON data from the request
    data = request.get_json()

    # Validate: make sure a title was provided
    if not data or not data.get("title", "").strip():
        return jsonify({"error": "Task title is required!"}), 400

    # Load existing tasks
    tasks = load_tasks()

    # Create the new task object
    new_task = {
        "id": get_next_id(tasks),
        "title": data["title"].strip(),
        "completed": False,
        "created_at": datetime.now().isoformat(),
    }

    # Add to list and save
    tasks.append(new_task)
    save_tasks(tasks)

    return jsonify(new_task), 201


# ── PUT /tasks/<id> ───────────────────────────
@app.route("/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    """
    Update an existing task.

    You can update:
    - "title": change the task text
    - "completed": toggle completion status (true/false)

    Example JSON body:
    {
        "title": "Updated title",
        "completed": true
    }
    """
    data = request.get_json()
    tasks = load_tasks()

    # Find the task with the given ID
    for task in tasks:
        if task["id"] == task_id:
            # Update title if provided (and not empty)
            if "title" in data:
                if not data["title"].strip():
                    return jsonify({"error": "Task title cannot be empty!"}), 400
                task["title"] = data["title"].strip()

            # Update completed status if provided
            if "completed" in data:
                task["completed"] = data["completed"]

            # Save and return the updated task
            save_tasks(tasks)
            return jsonify(task), 200

    # If we get here, the task wasn't found
    return jsonify({"error": "Task not found!"}), 404


# ── DELETE /tasks/<id> ────────────────────────
@app.route("/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    """
    Delete a task by its ID.
    Returns the deleted task object as confirmation.
    """
    tasks = load_tasks()

    # Find and remove the task
    for i, task in enumerate(tasks):
        if task["id"] == task_id:
            deleted_task = tasks.pop(i)
            save_tasks(tasks)
            return jsonify(deleted_task), 200

    # Task not found
    return jsonify({"error": "Task not found!"}), 404


# ══════════════════════════════════════════════
#  Run the Server
# ══════════════════════════════════════════════
if __name__ == "__main__":
    # Run on port 5000 with debug mode enabled
    # Debug mode auto-reloads when you change code!
    print("\n>> Starting Todo API Server...")
    print(">> Server running at: http://localhost:5000")
    print(">> API docs at: http://localhost:5000/\n")
    app.run(debug=True, port=5000)
