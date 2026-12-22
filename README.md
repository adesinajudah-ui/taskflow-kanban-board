# TaskFlow

A Kanban-style task board built with HTML and CSS. This is Week 1 of my SkillMe web development internship project, TaskFlow: Collaborative Sprint & Kanban Workspace.

## What's in it
- Three columns: To Do, In Progress and Done, each with a task count
- Reusable task cards with a colour-coded priority label (Low, Medium, High)
- An "Add task" form (not functional yet)
- Responsive layout: columns stack on screens under 700px

## Built with
HTML5, CSS Grid, CSS variables

## Screenshot
![TaskFlow board](Capture12.PNG)

## Features
- Add tasks with a title and priority (empty titles are rejected)
- Move tasks between To Do, In Progress and Done in both directions
- Delete tasks with a confirmation prompt
- Column counts update automatically
- Double-click a task title to edit it
- Responsive layout: columns stack under 700px

## How it works
Tasks live in a single `tasks` array in `script.js`. Every action changes the array, then `render()` redraws the board from it. One click listener on the board handles all the buttons (event delegation).

## Note
Tasks reset when the page is refreshed, because they aren't saved yet.
- Tasks are saved in the browser with localStorage, so they survive a refresh
- "Import sample tasks" fetches 5 todos from the JSONPlaceholder API (with loading and error messages)
- Live search by title, plus a priority filter
- "Clear board" button with confirmation