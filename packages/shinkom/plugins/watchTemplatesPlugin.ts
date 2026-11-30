import { type Plugin } from 'vite'
import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

export function watchElementTemplatesPlugin(): Plugin {
    const templatesDir = path.resolve("custom-elements")
    const jsTemplatesDir = path.resolve("src/core/elements/templates")
    const scriptPath = path.resolve("scripts/build-templates.ts")

    let running = false
    let pending = false

    const runCliScript = async () => {
        if (running) {
            pending = true
            return
        }

        running = true
        try {
            await execFileAsync('pnpm', ['exec', 'tsx', scriptPath], { cwd: ".", shell: true })
        } catch (error) {
            console.error(`[watch-element-templates] Failed to run template script: ${error}`)
        } finally {
            running = false
            if (pending) {
                pending = false
                await runCliScript()
            }
        }
    }

    return {
        name: "watch-element-templates",
        apply: 'serve',

        async buildStart() {
            await runCliScript()
        },

        configureServer(server) {
            server.watcher.add(templatesDir)

            const handleTemplateChange = async (file: string) => {
                const allowedFileExts = [".html", ".css"]
                const normalizedPath = path.normalize(file)
                const extension = '.' + normalizedPath.split(".").pop()

                if (!normalizedPath.startsWith(templatesDir + path.sep) || (extension && !allowedFileExts.includes(extension))) return

                await runCliScript()

                const affectedModules = Array.from(server.moduleGraph.idToModuleMap.values()).filter(
                    mod => {
                        return mod.file && path.normalize(mod.file).startsWith(jsTemplatesDir + path.sep)
                    }
                )

                if (affectedModules.length > 0) {
                    for (const mod of affectedModules) {
                        server.moduleGraph.invalidateModule(mod)
                    }
                    server.ws.send({
                        type: 'update',
                        updates: affectedModules.map(mod => ({
                            type: 'js-update',
                            path: mod.url,
                            acceptedPath: mod.url,
                            timestamp: Date.now()
                        })),
                    })
                } else {
                    server.ws.send({ type: 'full-reload' })
                }
            }

            server.watcher.on('add', handleTemplateChange)
            server.watcher.on('change', handleTemplateChange)
            server.watcher.on('unlink', handleTemplateChange)
        }
    }
}