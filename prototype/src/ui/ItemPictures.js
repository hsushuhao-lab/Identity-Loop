// Line drawings for everything that can be carried or put on a table.
const line='fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const PICTURES={
  key:'<circle cx="8" cy="8" r="4.6"/><circle cx="8" cy="8" r="1.4"/><path d="m11.4 11.4 9 9m-3.2-3.2 2.4-2.4m-5 -.2 2-2"/>',
  card:'<rect x="3" y="5.5" width="18" height="13" rx="1.6"/><path d="M3 9.6h18M6 14.6h5m4.4-1.6a2.4 2.4 0 0 1 0 3m1.8-4.4a4.6 4.6 0 0 1 0 5.8"/>',
  badge:'<path d="M9 5.2V3h6v2.2"/><rect x="4" y="5.2" width="16" height="15.6" rx="1.6"/><path d="M7.4 10h9.2m-9.2 3.6h9.2M6.6 18 17 8.4"/>',
  paper:'<path d="M5.5 3h9l4 4v14h-13z"/><path d="M14.5 3v4h4M8.6 11h7M8.6 14h7M8.6 17h4.4"/>',
  slip:'<path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21z"/><path d="M9 7.6h6M9 11h6m-6 3.4h3.4"/>',
  photo:'<rect x="3.4" y="4" width="17.2" height="16"/><rect x="5.8" y="6.4" width="12.4" height="9.4"/><path d="m5.8 14 3.6-3.6 3 3 2-1.8 3.8 3.6"/>',
  camera:'<path d="M3 8h4l1.6-2.6h6.8L17 8h4v11.4H3z"/><circle cx="12" cy="13.4" r="3.8"/><path d="M18 10.6h.6"/>',
  pen:'<path d="m4 20 1.2-4.6L16.6 4l3.4 3.4L8.6 18.8z"/><path d="m14.4 6.2 3.4 3.4M5.2 15.4l3.4 3.4"/>',
  coat:'<path d="M8.6 3 4 6v15h4.6V11m6.8 10H20V6l-4.6-3M8.6 3 12 8.4 15.4 3M8.6 21h6.8V11M12 8.4V21"/>',
  tape:'<rect x="2.6" y="5.6" width="18.8" height="12.8" rx="1.6"/><circle cx="8.4" cy="11.4" r="2.2"/><circle cx="15.6" cy="11.4" r="2.2"/><path d="M8.4 13.6h7.2M6.6 18.4l1.2-2.2h8.4l1.2 2.2"/>',
  gauze:'<path d="M4 6.4 18.6 4l1.6 13.4L6 20z"/><path d="m4.6 10 14.6-2.2M5.2 14l14.6-2.2M9 5.6l1.8 13.6M14 4.8l1.8 13.4"/>',
  tray:'<path d="M2.6 13h18.8l-2 5.4H4.6z"/><path d="M5 13a7 5.6 0 0 1 14 0M12 7.4V6m-7.4 14.4h14.8"/>',
  milk:'<path d="M8 9.4 9.4 6h5.2L16 9.4V21H8z"/><path d="M9.4 6V3.4h5.2V6M8 12.4h8M8 17h8m-2.4-13.600 2.600-1.400"/>',
  more:'<path d="M4 8.4h16l-1.4 11H5.4z"/><path d="M8.6 8.4V6a3.4 3.4 0 0 1 6.8 0v2.4"/>'
};
export const picture=icon=>`<svg viewBox="0 0 24 24" aria-hidden="true" ${line}>${PICTURES[icon]||PICTURES.paper}</svg>`;
