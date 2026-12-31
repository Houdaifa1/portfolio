import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { build } from 'vite'

const site = 'https://houdaifa.dev'
const dist = new URL('../dist/', import.meta.url)
const output = new URL('index.html', dist)
const outlet = '<!--app-html-->'
const html = await readFile(output, 'utf8')
const stylesheet = html.match(/<link rel="stylesheet"[^>]*>/)?.[0]

if (!html.includes(outlet)) {
  throw new Error('Missing portfolio render outlet in dist/index.html')
}
if (!stylesheet) {
  throw new Error('Missing stylesheet link in dist/index.html')
}

const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function structuredData(project, url) {
  const person = { '@type': 'Person', '@id': `${site}/#person`, name: 'Houdaifa Drahm', url: `${site}/` }
  const subject = {
    '@type': project.kind,
    '@id': `${url}#project`,
    name: project.name,
    description: project.summary,
    url: project.live ?? url,
    [['netpong', 'rotavise'].includes(project.slug) ? 'contributor' : 'author']: { '@id': person['@id'] },
    image: site + project.image,
    keywords: project.tags.join(', '),
    ...(project.kind === 'SoftwareSourceCode' && { codeRepository: project.repo }),
    ...(project.kind === 'WebApplication' && { applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web' }),
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: project.title,
        description: project.description,
        inLanguage: 'en',
        dateModified: project.updated,
        isPartOf: { '@id': `${site}/#website` },
        author: person,
        primaryImageOfPage: { '@type': 'ImageObject', url: site + project.image },
        mainEntity: { '@id': subject['@id'] },
      },
      subject,
      ...(project.film ? [{
        '@type': 'VideoObject',
        '@id': `${url}#film`,
        name: project.film.name,
        description: project.film.description,
        thumbnailUrl: site + project.film.poster,
        contentUrl: `${site}${project.film.file}.mp4`,
        uploadDate: `${project.updated}T00:00:00+01:00`,
        duration: `PT${project.film.seconds}S`,
      }] : []),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Houdaifa Drahm', item: `${site}/` },
          { '@type': 'ListItem', position: 2, name: project.name, item: url },
        ],
      },
    ],
  }
}

// The script of a demo, and the files it needs, so the browser asks for all of them at once.
function demoScripts(manifest, demo) {
  const entry = manifest['src/work.jsx'], file = manifest[Object.keys(manifest).find(key => manifest[key].name === demo)]
  const files = new Set()
  const add = item => { files.add(item.file); item.imports?.forEach(key => add(manifest[key])) }
  add(entry)
  add(file)
  files.delete(entry.file)
  return [...files].map(path => `<link rel="modulepreload" crossorigin href="/${path}">`).join('\n    ')
    + `\n    <script type="module" crossorigin src="/${entry.file}"></script>`
}

function workDocument(project, content, scripts) {
  const url = `${site}/work/${project.slug}/`
  const title = escape(project.title)
  const description = escape(project.description)
  const image = `${site}/work/${project.slug}-og.jpg`
  const imageAlt = escape(project.alt)
  const data = JSON.stringify(structuredData(project, url)).replace(/</g, '\\u003c')
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="author" content="Houdaifa Drahm" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Houdaifa Drahm" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${imageAlt}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${data}</script>
    ${stylesheet}${scripts ? `\n    ${scripts}` : ''}
    <link rel="icon" href="/favicon.ico?v=2" sizes="16x16 32x32 48x48" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
  </head>
  <body>
    ${content}
  </body>
</html>
`
}

function sitemap(work, homeUpdated) {
  const text = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const entry = (path, updated, image, film) => `  <url>
    <loc>${site}${path}</loc>
    <lastmod>${updated}</lastmod>
    <image:image>
      <image:loc>${site}${image}</image:loc>
    </image:image>${film ? `
    <video:video>
      <video:thumbnail_loc>${site}${film.poster}</video:thumbnail_loc>
      <video:title>${text(film.name)}</video:title>
      <video:description>${text(film.description)}</video:description>
      <video:content_loc>${site}${film.file}.mp4</video:content_loc>
      <video:duration>${film.seconds}</video:duration>
    </video:video>` : ''}
  </url>`
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${[
    entry('/', homeUpdated, '/houdaifa-drahm.jpg'),
    ...work.map(project => entry(`/work/${project.slug}/`, project.updated, project.image, project.film)),
  ].join('\n')}
</urlset>
`
}

const serverOutput = await mkdtemp(new URL('../node_modules/.portfolio-ssr-', import.meta.url))
try {
  await build({
    logLevel: 'warn',
    build: {
      ssr: 'src/prerender.js',
      outDir: serverOutput,
      copyPublicDir: false,
      rollupOptions: { output: { entryFileNames: 'prerender.mjs', chunkFileNames: '[name]-[hash].mjs' } },
    },
  })
  const { App, WorkPage, LOAD, work, homeUpdated } = await import(pathToFileURL(join(serverOutput, 'prerender.mjs')))
  const content = renderToString(createElement(App))
  await writeFile(output, html.replace(outlet, () => content))

  const manifestFile = new URL('.vite/manifest.json', dist)
  const manifest = JSON.parse(await readFile(manifestFile, 'utf8'))
  await rm(new URL('.vite/', dist), { recursive: true })

  for (const project of work) {
    const folder = new URL(`work/${project.slug}/`, dist)
    const Demo = project.demo && (await LOAD[project.demo.load]()).default
    const demoHtml = Demo && renderToString(createElement(Demo, { active: false, page: true }))
    const scripts = Demo && demoScripts(manifest, Demo.name)
    await mkdir(folder, { recursive: true })
    await writeFile(new URL('index.html', folder), workDocument(project, renderToStaticMarkup(createElement(WorkPage, { project, demoHtml })), scripts))
  }
  await writeFile(new URL('sitemap.xml', dist), sitemap(work, homeUpdated))
} finally {
  await rm(serverOutput, { recursive: true, force: true })
}
