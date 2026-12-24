// Storage that never throws at the caller. A blocked or full browser store must
// not stop the shift from starting; the caller is told and keeps playing in memory.

export function memoryStorage(blocked=false){
  const values=new Map();
  return {
    blocked,
    getItem:key=>values.has(key)?values.get(key):null,
    setItem:(key,value)=>{values.set(key,String(value));},
    removeItem:key=>{values.delete(key);}
  };
}

// Reading the property itself can throw (site data blocked, sandboxed frame).
export function browserStorage(){
  try{
    if(typeof window!=='undefined'&&window.localStorage){
      window.localStorage.getItem('IdentyLoop_StorageProbe');
      return window.localStorage;
    }
  }catch{
    return memoryStorage(true);
  }
  return memoryStorage(false);
}

// A separate save slot on the same store. QA fixtures and open rounds use one
// so they can never replace the player's own shift.
export function namespacedStorage(prefix,storage=browserStorage(),onWriteError=()=>{}){
  return {
    blocked:!!storage.blocked,
    prefix,
    getItem(key){try{return storage.getItem(prefix+key);}catch{return null;}},
    removeItem(key){try{storage.removeItem(prefix+key);}catch{}},
    setItem(key,value){try{storage.setItem(prefix+key,value);}catch(error){onWriteError(error);throw error;}}
  };
}

export function readJSON(storage,key){
  try{
    const raw=storage.getItem(key);
    return raw?JSON.parse(raw):null;
  }catch{
    return null;
  }
}
