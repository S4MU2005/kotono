/** Aplica o tema salvo antes da primeira pintura, para não piscar o tema errado. */
const script = `(function(){try{var t=localStorage.getItem("kotono-theme");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t}}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
