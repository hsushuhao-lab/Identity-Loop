using System;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEngine;

// Optional P2 import. No dependency on glTFast in the P1 door benchmark.
public static class NightShiftArt
{
    [MenuItem("Night Shift/Import and check shared models")]
    public static void Import()
    {
        if (!UnityEditor.PackageManager.PackageInfo.GetAllRegisteredPackages()
            .Any(p => p.name == "com.unity.cloud.gltfast"))
            throw new InvalidOperationException("Enable Unity glTFast before importing the P2 models.");

        var source = Path.GetFullPath(Path.Combine(Application.dataPath, "../../prototype/public/assets/remaster"));
        const string target = "Assets/Generated/Remaster";
        Directory.CreateDirectory(target);
        AssetDatabase.Refresh();
        foreach (string key in new[] { "room316", "station4", "guardDesk", "guard", "emergency2", "gallery8", "wardRooms", "bridgeWatch" })
        {
            string path = target + "/" + key + ".glb";
            File.Copy(Path.Combine(source, key + ".glb"), path, true);
            AssetDatabase.ImportAsset(path, ImportAssetOptions.ForceSynchronousImport | ImportAssetOptions.ForceUpdate);
            var assets = AssetDatabase.LoadAllAssetsAtPath(path);
            var model = assets.OfType<GameObject>().FirstOrDefault();
            if (model == null || !assets.OfType<Mesh>().Any() || !assets.OfType<Material>().Any() ||
                !assets.OfType<Texture2D>().Any())
                throw new InvalidDataException("Missing mesh, material or texture after import: " + path);
            if (key == "guard")
            {
                if (!model.GetComponentsInChildren<SkinnedMeshRenderer>(true).Any(r => r.bones.Length > 0))
                    throw new InvalidDataException("No skinned guard rig in " + path);
                // P1 can still compile this editor command without the optional Animation module.
                var clips = assets.Where(a => a && a.GetType().Name == "AnimationClip").Select(a => a.name);
                foreach (string name in new[] { "Idle", "Blink", "Speak", "Listen", "LookLeft", "LookRight", "DeskCall" })
                    if (!clips.Contains(name)) throw new InvalidDataException("Missing guard clip: " + name);
            }
            Debug.Log("Imported " + path + " with " + assets.OfType<Mesh>().Count() + " meshes.", model);
        }
    }
}
