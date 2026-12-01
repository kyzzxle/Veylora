# Anatomy model tools

These scripts make the 3D models used by the skeletal and muscular system
simulators. The finished files are in `public/models/`. The website build does
not run these scripts. You only need them to change the models.

The model licenses and credits are in
[`public/models/LICENSES.txt`](../../public/models/LICENSES.txt). **Keep
`muscles-zanatomy.bin` separate from the other models.** It is CC BY-SA 4.0. The
other two are CC BY 4.0.

## Source files

Download these and extract them outside the project folder. Don't commit them.

| Source | File |
| --- | --- |
| [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) | `isa_BP3D_4.0_obj_99.zip` |
| [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) | `Startup.blend` from `Z-Anatomy.zip` |
| [Blender 4.5](https://www.blender.org/download/lts/4-5/) | Used to read the Z-Anatomy file |

## Steps

1. **Build the skeleton.** Do this first, because the muscles are fitted to it.

   ```
   node tools/anatomy/build-skeleton.mjs <folder with the FJ*.obj files>
   ```

2. **Export the Z-Anatomy meshes.** Keep `--disable-autoexec`. The `.blend` file
   contains a script that would otherwise run by itself.

   ```
   node tools/anatomy/build-muscles.mjs --names names.json
   blender --background --factory-startup --disable-autoexec Startup.blend --python tools/anatomy/export-zanatomy.py -- names.json <output folder>
   ```

3. **Build the muscles.** This takes a few minutes.

   ```
   node tools/anatomy/build-muscles.mjs <folder with the FJ*.obj files> <output folder from step 2>
   ```

4. If a model file changed, increase its `?v=` number. The numbers are in
   `src/simulators/skeleton/skeleton.ts` and `src/simulators/muscle/body.ts`.
   Otherwise, some visitors may keep an old copy.

## Files

- `muscle-parts.mjs`: lists the source meshes used for each muscle.
- `fit.mjs`: reshapes the Z-Anatomy muscles to fit the BodyParts3D skeleton. It
  matches bones and some muscles found in both models, then uses the matches to
  make one smooth warp (a thin-plate spline).
- `pack.mjs`: reads, simplifies and saves the models, and estimates which parts
  of the long limb muscles are tendons.
- `src/simulators/anatomy/model.ts`: loads the finished files in the browser.
