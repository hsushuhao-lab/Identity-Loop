import {readFileSync} from 'node:fs';

// Source contracts span the bootstrap and its extracted runtime modules.
// Preserve function boundaries for tests that execute a handler in a VM.
export const runtimeSource=['main','PlayerSettings','ShiftEvents','StoryQA','InteractionRouter','LinearAct1Runtime','FrameLoop']
  .map(name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8'))
  .join('\n');
