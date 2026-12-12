using System.Collections;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Scripting;

public sealed class DoorTrial : MonoBehaviour
{
    private bool open;
    private bool moving;

#if UNITY_WEBGL && !UNITY_EDITOR
    [DllImport("__Internal")]
    private static extern void ReportDoorState(int state);
#else
    private static void ReportDoorState(int state) => Debug.Log($"Door state {state}");
#endif

    private IEnumerator Start()
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        WebGLInput.captureAllKeyboardInput = false;
#endif
        yield return new WaitForEndOfFrame();
        ReportDoorState(0);
    }

    // The web template sends the E key, button, and canvas hits to the same hinge.
    [Preserve]
    public void Toggle()
    {
        if (!moving) StartCoroutine(Swing());
    }

    [Preserve]
    public void TryHit(string viewport)
    {
        var point = JsonUtility.FromJson<Vector2>(viewport);
        var ray = Camera.main.ViewportPointToRay(point);
        if (Physics.Raycast(ray, out var hit, 6f) && hit.transform.IsChildOf(transform))
            Toggle();
    }

    private IEnumerator Swing()
    {
        moving = true;
        ReportDoorState(1);
        var from = transform.localRotation;
        var to = Quaternion.Euler(0, open ? 0 : -78, 0);
        const float duration = 0.52f;
        for (float elapsed = 0; elapsed < duration; elapsed += Time.deltaTime)
        {
            transform.localRotation = Quaternion.Slerp(from, to, Mathf.SmoothStep(0, 1, elapsed / duration));
            yield return null;
        }
        transform.localRotation = to;
        open = !open;
        yield return new WaitForEndOfFrame();
        moving = false;
        ReportDoorState(open ? 2 : 0);
    }
}
