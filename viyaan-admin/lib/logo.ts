// The approved Viyaan mark, traced from assets/viyaan-approved.png (1536×1024 pixel space, 99.2% pixel overlap).
// Two pieces: the main interlocking V and the lower tip.
export const LOGO_MAIN = [[369,158],[332,194],[332,256],[413,375],[639,720],[646,717],[831,583],[1031,268],[1033,266],[1067,267],[1077,284],[1076,288],[847,648],[845,650],[836,649],[810,609],[741,658],[788,735],[799,740],[884,739],[1204,255],[1204,194],[1169,158],[1000,158],[830,425],[773,519],[667,599],[661,600],[460,288],[459,284],[470,266],[502,266],[505,268],[695,565],[762,516],[537,159]];
export const LOGO_TIP = [[717,676],[657,718],[645,729],[757,885],[769,898],[876,749],[768,749],[763,745]];

// Box the mark sits in, used for the flat SVG version.
export const LOGO_VIEWBOX = '320 150 896 760';

const toPath = (pts: number[][]) => "M" + pts.map((p) => p.join(" ")).join("L") + "Z";
export const LOGO_PATH = toPath(LOGO_MAIN) + toPath(LOGO_TIP);
