# Third-party notices

The root [MIT license](LICENSE) covers project-owned code and documentation in
the current source tree. Third-party material retains its original terms and
copyright notices.

| Material | Scope | Terms and provenance |
| --- | --- | --- |
| shadcn/ui | Default-registry components and local adaptations under `src/components/ui/`, `src/hooks/use-mobile.tsx`, `src/hooks/use-toast.ts`, `src/lib/utils.ts`, and the related theme and registry configuration | MIT, copyright 2023 shadcn. [Default registry](https://github.com/shadcn-ui/ui/tree/84bd724d97005f98b54d064aed5883b79aac1fd3/apps/www/registry/default) and [upstream license](https://github.com/shadcn-ui/ui/blob/84bd724d97005f98b54d064aed5883b79aac1fd3/LICENSE.md). |
| Vite and Tailwind CSS | Vite starter conventions, generated JavaScript bootstrap code, and generated CSS including Tailwind Preflight | MIT, including the modern-normalize notice for [Tailwind Preflight](https://v3.tailwindcss.com/docs/preflight). See the [distribution license file](public/third-party-licenses.txt). |
| Browser runtime dependencies | Direct and transitive packages included in the production browser bundle, including Radix UI, React, React Router, Three.js, and Lucide icons | See the versioned list and original notices in the [distribution license file](public/third-party-licenses.txt). It includes the Feather MIT notice for the applicable Lucide icons and the Apache 2.0 terms for Class Variance Authority. |
| Inter and JetBrains Mono | Fonts requested through Google Fonts CSS | SIL Open Font License 1.1. [Inter license](https://github.com/rsms/inter/blob/master/LICENSE.txt) and [JetBrains Mono license](https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt). |

The browser build carries the distribution license file at
`third-party-licenses.txt`. Packages used through the dependency manifests
retain the notices in their upstream distributions. Refresh the browser
bundle inventory and its notices when the bundled dependencies change.

## Lovable starter and visual assets

The project began with Lovable's Vite/React starter. The application code
developed in that project is covered by Lovable's project ownership and export
terms. Lovable platform materials and separately licensed components keep
their respective terms. [Lovable Terms of Service](https://lovable.dev/terms)
and [source ownership and portability](https://docs.lovable.dev/tips-tricks/deployment-hosting-ownership).

The release tree uses a CSS background on the home page. The original hero
photo, favicon, placeholder artwork and hosted preview image were removed
after their redistribution terms could not be verified. Earlier Git
revisions predate this release's licensing statement.
