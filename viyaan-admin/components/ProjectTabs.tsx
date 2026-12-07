export default function ProjectTabs({ on }: { on: 'projects' | 'tasks' | 'upcoming' }) {
  return (
    <div className="tabs" aria-label="Project views">
      <a href="/projects" aria-current={on === 'projects' ? 'page' : undefined}>Projects</a>
      <a href="/projects/tasks" aria-current={on === 'tasks' ? 'page' : undefined}>Task board</a>
      <a href="/projects/upcoming" aria-current={on === 'upcoming' ? 'page' : undefined}>Upcoming</a>
    </div>
  );
}
