/** Public documentation. */
interface Props { x: string }
function Demo(p: Props) { return <div />; }
type Other = { y: number };
const unrelated = 1;
function View(p: Other) { return <div />; }
