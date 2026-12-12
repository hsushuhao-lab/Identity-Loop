using System;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

public static class WebTrialBuild
{
    private const string Folder = "Assets/Generated";
    private const string ScenePath = Folder + "/Entrance.unity";

    [MenuItem("Night Shift/Build Web trial")]
    public static void Build()
    {
        if (EditorUserBuildSettings.activeBuildTarget != BuildTarget.WebGL)
            throw new InvalidOperationException("Select Web as the active build target first.");
        if (!Application.isBatchMode && !EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())
            return;

        if (!AssetDatabase.IsValidFolder(Folder))
            AssetDatabase.CreateFolder("Assets", "Generated");

        var renderer = ScriptableObject.CreateInstance<UniversalRendererData>();
        AssetDatabase.CreateAsset(renderer, Folder + "/Renderer.asset");
        var pipeline = UniversalRenderPipelineAsset.Create(renderer);
        AssetDatabase.CreateAsset(pipeline, Folder + "/Pipeline.asset");
        GraphicsSettings.defaultRenderPipeline = pipeline;
        QualitySettings.renderPipeline = pipeline;

        CreateEntrance();
        AssetDatabase.SaveAssets();
        PlayerSettings.productName = "Night Shift Web Trial";
        PlayerSettings.WebGL.template = "PROJECT:NightShift";
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Gzip;
        PlayerSettings.WebGL.decompressionFallback = true;
        var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions {
            scenes = new[] { ScenePath },
            locationPathName = "Build/Web",
            target = BuildTarget.WebGL,
            options = BuildOptions.None
        });
        if (report.summary.result != BuildResult.Succeeded)
            throw new InvalidOperationException($"Web build failed: {report.summary.result}");
    }

    private static void CreateEntrance()
    {
        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        var camera = new GameObject("Entrance").AddComponent<Camera>();
        camera.tag = "MainCamera";
        camera.transform.position = new Vector3(0, 1.5f, -3.1f);
        camera.transform.rotation = Quaternion.Euler(7, 0, 0);
        camera.fieldOfView = 52;
        camera.clearFlags = CameraClearFlags.SolidColor;
        camera.backgroundColor = new Color(0.025f, 0.044f, 0.04f);
        RenderSettings.ambientMode = AmbientMode.Flat;
        RenderSettings.ambientLight = new Color(0.27f, 0.31f, 0.29f);

        var light = new GameObject("Corridor light").AddComponent<Light>();
        light.type = LightType.Directional;
        light.color = new Color(1f, 0.93f, 0.78f);
        light.transform.rotation = Quaternion.Euler(35, 25, 0);
        light.intensity = 1.3f;

        var ivory = Surface("Ivory", new Color32(195, 192, 164, 255));
        var sage = Surface("Sage", new Color32(75, 98, 88, 255));
        var wood = Surface("Wood", new Color32(98, 62, 43, 255));
        var trim = Surface("Trim", new Color32(51, 41, 35, 255));
        var brass = Surface("Brass", new Color32(192, 153, 91, 255));
        Block("Floor", new Vector3(0, -.05f, 0), new Vector3(16, .1f, 12), sage);
        Block("Lintel", new Vector3(0, 2.85f, 0), new Vector3(16, 1.3f, .14f), ivory);
        foreach (int side in new[] { -1, 1 })
        {
            Block("Wall", new Vector3(3.6f * side, 1.1f, 0), new Vector3(6, 2.2f, .14f), ivory);
            Block("Wainscot", new Vector3(3.6f * side, .48f, -.08f), new Vector3(6, .96f, .04f), sage);
            Block("Rail", new Vector3(3.6f * side, .98f, -.11f), new Vector3(6, .045f, .08f), trim);
            Block("Jamb", new Vector3(.64f * side, 1.1f, -.035f), new Vector3(.08f, 2.2f, .2f), trim);
        }
        Block("Frame", new Vector3(0, 2.24f, -.035f), new Vector3(1.36f, .08f, .2f), trim);
        var hinge = new GameObject("Door").transform;
        hinge.position = new Vector3(-.6f, 0, 0);
        hinge.gameObject.AddComponent<DoorTrial>();
        Block("Door leaf", new Vector3(.6f, 1.1f, 0), new Vector3(1.19f, 2.18f, .055f), wood, hinge);
        Block("Lever plate", new Vector3(1.06f, 1, -.04f), new Vector3(.065f, .21f, .03f), brass, hinge);
        Block("Lever", new Vector3(1, 1.03f, -.09f), new Vector3(.165f, .036f, .095f), brass, hinge);
        if (!EditorSceneManager.SaveScene(scene, ScenePath))
            throw new InvalidOperationException("Failed to save the Web trial scene.");
    }

    private static Material Surface(string name, Color color)
    {
        var material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
        material.SetColor("_BaseColor", color);
        AssetDatabase.CreateAsset(material, Folder + "/" + name + ".mat");
        return material;
    }

    private static void Block(string name, Vector3 center, Vector3 size, Material material, Transform parent = null)
    {
        var block = GameObject.CreatePrimitive(PrimitiveType.Cube);
        block.name = name;
        block.transform.SetParent(parent, false);
        block.transform.localPosition = center;
        block.transform.localScale = size;
        block.GetComponent<MeshRenderer>().sharedMaterial = material;
    }
}
