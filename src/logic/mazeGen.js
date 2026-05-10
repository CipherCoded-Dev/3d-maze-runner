export const generateMaze = (width, height) => {
  let grid = Array(height).fill().map(() => Array(width).fill(1));
  let stack = [];
  let current = { x: 1, y: 1 };
  grid[current.y][current.x] = 0; 

  const getNeighbors = (x, y) => {
    let neighbors = [];
    if (y > 2) neighbors.push({ x, y: y - 2, stepX: x, stepY: y - 1 });
    if (y < height - 2) neighbors.push({ x, y: y + 2, stepX: x, stepY: y + 1 });
    if (x > 2) neighbors.push({ x: x - 2, y, stepX: x - 1, stepY: y });
    if (x < width - 2) neighbors.push({ x: x + 2, y, stepX: x + 1, stepY: y });
    return neighbors.filter(n => grid[n.y][n.x] === 1);
  };

  stack.push(current);
  let safety = 0;
  while (stack.length > 0 && safety < 5000) {
    safety++;
    let neighbors = getNeighbors(current.x, current.y);
    if (neighbors.length > 0) {
      let next = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[next.stepY][next.stepX] = 0; 
      grid[next.y][next.x] = 0; 
      stack.push(next);
      current = next;
    } else {
      current = stack.pop(); 
    }
  }
  return grid;
};