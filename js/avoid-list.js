// Avoid list: parts the AI must never pick for you. Kept on this computer (like your own parts).
// Add a part from the Parts Library ("Never pick this part"). The AI helper and its parts search skip anything on the list.
// You can still choose a listed part yourself in the Parts Library or the wizard.
const AVOID_LIST=(()=>{
  const KEY='ev.avoidList';
  const read=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}};
  const write=a=>{try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){/* private mode: the list is not kept */}};
  return {
    all:read,
    has:id=>read().includes(id),
    add:id=>{const a=read();if(!a.includes(id)){a.push(id);write(a);}},
    remove:id=>write(read().filter(x=>x!==id)),
    // returns true when the part is now on the list
    toggle(id){const on=this.has(id);if(on)this.remove(id);else this.add(id);return !on;}
  };
})();
