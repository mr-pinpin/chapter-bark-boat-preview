(() => {
  function completeBarkBoat(story) {
    const prefix = 'images/bark-boat/';
    const ruText = v => typeof v?.ru === 'string' && v.ru.trim();
    if (story?.id !== 'bark-boat' || !ruText(story.title) || !Array.isArray(story.scenes) ||
        story.scenes.length !== 216 || story.spreads?.length !== story.scenes.length) return false;
    const seen = new Set();
    return story.scenes.every((scene, index) => {
      const spread = story.spreads[index];
      if (!scene || seen.has(scene.id) || !spread || spread.scenes?.length !== 1 || spread.scenes[0] !== index) return false;
      seen.add(scene.id);
      const paras = scene.paragraphs?.ru;
      if (!Array.isArray(paras) || (index === 0 ? paras.length !== 0 : !paras.length || !paras.every(p => typeof p === 'string' && p.trim()))) return false;
      return index === 0
        ? scene.role === 'title' && scene.image === story.cover.ru && scene.width === 1024 && scene.height === 1536 && spread.style === 'cover'
        : scene.id === 'scene-' + String(index).padStart(3, '0') && scene.image === prefix + scene.id + '.webp' && scene.width === 1536 && scene.height === 1024 && spread.style === 'elder';
    });
  }
  function fillLanguages(story) {
    const fill = v => v && typeof v === 'object' && !Array.isArray(v) && 'ru' in v ? Object.assign(v, {en: v.en || v.ru, es: v.es || v.ru}) : v;
    fill(story.title); fill(story.cover);
    for (const scene of story.scenes) { fill(scene.alt); fill(scene.images);
      scene.paragraphs = {ru: scene.paragraphs.ru, en: scene.paragraphs.en?.length ? scene.paragraphs.en : scene.paragraphs.ru, es: scene.paragraphs.es?.length ? scene.paragraphs.es : scene.paragraphs.ru}; }
    for (const nav of story.sectionNav || []) fill(nav.title);
    return story;
  }

  async function load(id) {
    if (id !== 'bark-boat') return null;
    const [story, available] = await Promise.all(['bark-boat', 'illustrations'].map(async key => {
      const response = await fetch('stories/' + key + '.json', {cache:'no-cache'});
      if (!response.ok) throw new Error(key);
      return response.json();
    }));
    if (!completeBarkBoat(story) || !available[story.cover.ru]) return null;
    story.available = available;
    return fillLanguages(story);
  }

  function edition(story, lang) {
    return {
      title:story.title[lang], scenes:story.scenes.map(scene => ({paragraphs:scene.paragraphs[lang]})),
      images:story.scenes.map((scene, index) => ({...scene, scene:index + 1,
        src:scene.images?.[lang] || (index === 0 && story.spreads[0]?.style === 'cover' ? story.cover[lang] : scene.image)}))
    };
  }
  window.standaloneStories = {complete:completeBarkBoat, load, edition,
    available:async () => (await Promise.all(['bark-boat'].map(id => load(id)))).filter(Boolean)};
})();
