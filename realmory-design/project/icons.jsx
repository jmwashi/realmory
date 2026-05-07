/* global React */
// Lucide-style line icons. 16x16 viewBox. Stroke=currentColor.
const Icon = ({ d, size = 16, sw = 1.6, fill, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
       stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
       {...rest}>
    {typeof d === 'string' ? <path d={d} /> : d}
  </svg>
);

const I = {
  // navigation
  Home:    (p) => <Icon {...p} d="M3 11l9-8 9 8M5 10v10h14V10" />,
  Compass: (p) => <Icon {...p} d={<><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5L13 13l-4.5 2.5L11 11z"/></>} />,
  Book:    (p) => <Icon {...p} d="M4 4h11a3 3 0 013 3v13H7a3 3 0 01-3-3V4zM4 17a3 3 0 013-3h11" />,
  Users:   (p) => <Icon {...p} d={<><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3 3-5 7-5s7 2 7 5"/><path d="M16 4a3.5 3.5 0 010 7M22 20c0-2-1.5-4-4-4.5"/></>} />,
  Map:     (p) => <Icon {...p} d="M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />,
  Sword:   (p) => <Icon {...p} d="M14.5 3h6v6L9 20.5 3.5 15 14.5 3zM5 18l1.5 1.5M14.5 9l-1-1" />,
  Sparkle: (p) => <Icon {...p} d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />,
  Scroll:  (p) => <Icon {...p} d="M5 4h11v13a3 3 0 003 3H8a3 3 0 01-3-3V4zM16 4a2 2 0 012 2v3h2" />,
  Note:    (p) => <Icon {...p} d="M5 3h10l4 4v14H5V3zM15 3v4h4M8 11h8M8 15h8M8 19h5" />,
  // actions
  Search:  (p) => <Icon {...p} d={<><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></>} />,
  Plus:    (p) => <Icon {...p} d="M12 5v14M5 12h14" />,
  ChevDown:(p) => <Icon {...p} d="M6 9l6 6 6-6" />,
  ChevR:   (p) => <Icon {...p} d="M9 6l6 6-6 6" />,
  ChevL:   (p) => <Icon {...p} d="M15 6l-6 6 6 6" />,
  More:    (p) => <Icon {...p} d={<><circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/></>} />,
  Eye:     (p) => <Icon {...p} d={<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></>} />,
  EyeOff:  (p) => <Icon {...p} d="M3 3l18 18M10.6 6.2A10 10 0 0112 6c6.5 0 10 7 10 7a17 17 0 01-3.3 4M6.7 6.7C3.7 8.6 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1.1M9 9.5A3 3 0 0014 14" />,
  Link:    (p) => <Icon {...p} d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />,
  Tag:     (p) => <Icon {...p} d={<><path d="M3 12V3h9l9 9-9 9-9-9z"/><circle cx="7.5" cy="7.5" r="1.2"/></>} />,
  Clock:   (p) => <Icon {...p} d={<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>} />,
  Filter:  (p) => <Icon {...p} d="M3 5h18l-7 9v6l-4-2v-4L3 5z" />,
  Grid:    (p) => <Icon {...p} d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  List:    (p) => <Icon {...p} d="M8 5h13M8 12h13M8 19h13M3.5 5h.01M3.5 12h.01M3.5 19h.01" />,
  Play:    (p) => <Icon {...p} d="M6 4l14 8-14 8z" fill="currentColor" />,
  Pause:   (p) => <Icon {...p} d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" />,
  Skull:   (p) => <Icon {...p} d={<><path d="M5 11a7 7 0 1114 0v4l-2 2v3h-4v-2h-2v2H7v-3l-2-2v-4z"/><circle cx="9" cy="11" r="1.2"/><circle cx="15" cy="11" r="1.2"/></>} />,
  Heart:   (p) => <Icon {...p} d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z" />,
  Shield:  (p) => <Icon {...p} d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6l8-3z" />,
  Dice:    (p) => <Icon {...p} d={<><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.2"/><circle cx="16" cy="8" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="8" cy="16" r="1.2"/><circle cx="16" cy="16" r="1.2"/></>} />,
  Bolt:    (p) => <Icon {...p} d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  Coin:    (p) => <Icon {...p} d={<><circle cx="12" cy="12" r="9"/><path d="M9 9h6M9 15h6M12 7v10"/></>} />,
  Flag:    (p) => <Icon {...p} d="M5 21V4M5 5h13l-2 4 2 4H5" />,
  Settings:(p) => <Icon {...p} d={<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.8.3l-.1.1A2 2 0 114.3 17l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.8l-.1-.1A2 2 0 117 4.3l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></>} />,
  Bell:    (p) => <Icon {...p} d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 004 0" />,
  Inbox:   (p) => <Icon {...p} d="M3 13l3-9h12l3 9v6H3zM3 13h5l1 3h6l1-3h5" />,
  Type:    (p) => <Icon {...p} d="M4 6V4h16v2M9 20h6M12 4v16" />,
  Anchor:  (p) => <Icon {...p} d={<><circle cx="12" cy="6" r="2"/><path d="M12 8v14M5 16a7 7 0 0014 0M3 17h2M19 17h2"/></>} />,
};

window.RM_I = I;
