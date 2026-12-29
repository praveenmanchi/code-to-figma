# Code → Figma

A Figma plugin that compares your real iOS, Android and web components with one Figma component, shows every difference, and lets you match the Figma variables to the code. It never changes your code.

Each code folder can have its own Figma mode. For example, the iOS button, the Android button and the web button all belong to the same Figma button, and each has its own mode in one variable collection. A mode is optional: without one, a folder is still compared and is in the report.

## Install

You need [Node.js](https://nodejs.org) and the Figma **desktop** app.

```bash
cd plugin
npm install
npm run build
```

Then in Figma: **Plugins → Development → Import plugin from manifest…** and choose `plugin/manifest.json`. Start it from **Plugins → Development → Code → Figma**.

After a new build, close the plugin and start it again.

## Set up (once)

1. Open the Figma file with your components and variables, and start the plugin.
2. Click **Open settings**.
3. Under **Source code**, choose a folder for iOS, Android and web. Use the ones you have. You can add more, such as a second website. A `.zip` can be dropped too.
4. Optional: choose the variable collection, and a Figma mode for each folder. Modes with the same name as a folder are filled in for you. A folder without a mode is compared with the first mode of the collection. To change values for several folders, give each its own mode.
5. Under **Figma libraries**, use the open file, or connect other files by link. Other files need a Figma access token.
6. Click **Save settings**, then **Scan components**.

To try it without your own code, use the folders in [`test file`](test%20file/README.md).

## Use it

1. **Components:** the card at the top shows how many components are in all folders, in some of them, and which are missing in each folder and in Figma. Click a number to see only those. Check that the right file was found in each folder, and change it if not.
2. **Open** a component. You see Figma next to the code, and one column per folder. **All variables of this component** lists the variables it uses in Figma, the values in code that have no Figma variable yet, and the variables that were not found in code.
3. Change a value: pick a variable from your library, type a value, or click **Match all to code**.
4. Click **Create report** to put a detailed report on the Figma canvas: pictures, differences, variables and missing components. It can hold one component or all of them. No variable is changed.
5. Click **Update variables** to see what will change.

The Figma side of the preview is your real component, exported by Figma. With changes that are not in Figma yet, it is drawn from the values. React components from web folders are really run. iOS and Android are drawn from the values in the code.

## What the plugin remembers

When you open the plugin again, it goes on where you stopped.

| Remembered | For |
|---|---|
| Code folders and a copy of their code | every Figma file |
| Figma access token | every Figma file |
| Connected Figma files | this Figma file. A new file starts with the ones you used last |
| Variable collection, mode of each folder | this Figma file |
| Linked components and the files you chose | this Figma file |
| Values you changed but did not update yet | this Figma file |
| The component that was open | this Figma file |

- **When your code changes, choose the folder again in Settings.** Figma does not let a plugin open a folder by itself, so it works with its copy. The Components screen shows the date of the copy.
- **There is room for 5 MB**, the limit Figma gives a plugin. Code is compressed, which often makes it about three times smaller. If a folder does not fit, the plugin says so and you choose it again next time. Choosing only your components folder helps.
- **Everything stays on this computer.** On another computer you set it up again. Removing a folder in Settings also deletes its copy.
- The setup of 20 Figma files is kept. After that the oldest one goes, those with values you did not update yet last.

## If something is wrong

| You see | Do this |
|---|---|
| "Using your code from …", and your code is newer | Settings → choose the folder again → Save settings → Scan components |
| "The plugin has no copy of …" | The folder was too large to keep. Choose it again in Settings |
| "Some settings are not saved" | The message says why. Usually a folder is too large |
| A component is missing | Check the folder in Settings. Only Swift, Android XML, TSX/JSX and CSS are read |
| A web component is drawn instead of run | The reason is under the picture, often an npm package the preview does not have |
| The plugin looks old after a build | Close it and start it again |

## Not working yet

- **Update variables** does not change a real Figma branch yet, and the report option in that window is only a preview. The plugin says so and changes nothing. To put a report on the canvas, use **Create report**.

## More

- [`plugin/README.md`](plugin/README.md): for developers
- [`docs/multi-source-mapping.md`](docs/multi-source-mapping.md): how folders, components and modes belong together
