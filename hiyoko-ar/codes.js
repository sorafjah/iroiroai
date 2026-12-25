// カードの番号（4×4マス）。どの向きで見ても6マス以上ちがうものを選んである
export const CODES=[1982,4718,44150,60556];
export const NAMES=['ひよこ','ママ','ごはん','いけ'];
export function markerSVG(id,s=600){let r='';const u=s/8;for(let y=0;y<4;y++)for(let x=0;x<4;x++)if(CODES[id]>>(y*4+x)&1)r+=`<rect x="${(x+2)*u-.5}" y="${(y+2)*u-.5}" width="${u+1}" height="${u+1}" fill="#fff"/>`;
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><rect x="${u}" y="${u}" width="${6*u}" height="${6*u}" fill="#000"/>${r}</svg>`}
