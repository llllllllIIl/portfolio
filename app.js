(() => {
  const toolbar = document.querySelector('#filters');
  const projects = Array.from(document.querySelectorAll('.project'));
  const buttons = Array.from(toolbar.querySelectorAll('button'));
  const count = document.querySelector('#count');
  let active = 'all';
  function select(category) {
    active = category;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    projects.forEach(project => project.hidden = category !== 'all' && project.dataset.cat !== category);
    count.textContent = String(projects.filter(project => !project.hidden).length);
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.filter)));
  toolbar.hidden = false;
  function showLinkedProject() {
    const linked = projects.find(project => '#' + project.id === location.hash);
    if (!linked) return;
    if (active !== 'all' && active !== linked.dataset.cat) select('all');
    linked.open = true;
    linked.scrollIntoView({block: 'start'});
  }
  window.addEventListener('hashchange', showLinkedProject);
  showLinkedProject();
})();
