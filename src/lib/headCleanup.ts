// Netlify's edge inserts a line break and a promotional HTML comment
// ("This site is hosted on Netlify…") into <head>, right after
// <meta charSet>. The page source never contains them, so React finds an
// unexpected text node while hydrating <head> and throws error #418 on every
// page, then re-renders the whole page on the client. There is no Netlify
// setting to turn the injection off.
//
// This runs synchronously in <head> before React hydrates (see layout.tsx)
// and removes comments and whitespace-only text that are direct children of
// <head>. Next.js renders neither there, so only the injected nodes go;
// React's own comment markers live in <body> and are left alone.
export const headCleanupScript = `(function(){try{var h=document.head,n=h&&h.firstChild;while(n){var x=n.nextSibling;if(n.nodeType===8||(n.nodeType===3&&!/\\S/.test(n.nodeValue)))h.removeChild(n);n=x}}catch(e){}})()`;
