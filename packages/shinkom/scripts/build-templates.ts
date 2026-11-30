import fs from 'node:fs'
import path from 'node:path'

const customElementsPath = path.resolve("./custom-elements")

if (fs.existsSync(customElementsPath)) {
    const readDirs = (dir: string): string[] => {
        const entries = fs.readdirSync(dir, { encoding: "utf-8", "withFileTypes": true })

        const files = entries.map(entry => {
            const res = path.resolve(dir, entry.name)
            if (entry.isDirectory()) return readDirs(res)
            return [res]
        })

        return files.flat()
    }

    const filePaths = readDirs(customElementsPath)
    const fileContents = filePaths.map(file => {
        return fs.readFileSync(file, { encoding: 'utf-8' })
    })

    const filePathsSplit = filePaths.map(file => {
        const split = file.split("\\")
        const res = []
        let i = split.length - 1
        while (split[i] !== "custom-elements") {
            res.push(split[i])
            i--
        }
        return res
    })

    const newFilePaths = []


    for (const split of filePathsSplit) {
        let res = ""
        for (let i = split.length - 1; i >= 0; i--) {
            res += split[i] + '/'
        }
        newFilePaths.push(res.substring(0, res.length - 1))
    }

    const templatesPath = path.resolve("./src/core/elements/templates")

    if (fs.existsSync(templatesPath)) {
        for (let i = 0; i < newFilePaths.length; i++) {
            if (newFilePaths[i].endsWith(".html") || newFilePaths[i].endsWith(".css")) {
                const res = path.resolve(templatesPath, newFilePaths[i].replace(".html", ".templates.js").replace(".css", ".templates.js"))
                if (!fs.existsSync(res)) {
                    const split = newFilePaths[i].split("/")
                    split.pop()
                    const dir = split.join("/")
                    const tRes = path.resolve(templatesPath, dir)
                    fs.mkdirSync(tRes, { recursive: true })
                }
                const templateName = newFilePaths[i]
                    .split("/")
                    .reverse()[0]
                    .replaceAll("-", "_")
                    .replace(".", "_")
                fs.writeFileSync(res, `export const ${templateName} = \`${fileContents[i]}\``, { encoding: 'utf-8' })
            }
        }
        console.log("well done")
    }
}