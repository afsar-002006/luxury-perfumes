# ÉCLIPSE website

    npm install
    npm run dev      # local development
    npm run build    # single self-contained dist/index.html

React + Vite, Tailwind, GSAP ScrollTrigger, React Three Fiber, Framer Motion, Lenis.

## Replace before launch
- Product names, notes, prices, manufacturing copy: `src/data.js`, `src/components/Story.jsx`
- Address, social links: `src/components/Contact.jsx`
- Connect the contact form, newsletter and checkout to real services (none are connected)
- Images: `src/assets/`. Confirm you hold the rights to the photographs
  (ingredients, still, inspection, filling line). Add jasmine, lavender and bergamot photos.
- `scripts/render.py` produces the bottle and lab renders (needs Blender's `bpy`).
