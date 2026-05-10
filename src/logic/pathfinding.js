// Make sure the word "export" is exactly like this:
export const getNextMoveAStar = (start, target, grid) => {
  if (!grid || !grid.length || !start || !target) return start;

  const heuristic = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  let openSet = [{ ...start, g: 0, f: heuristic(start, target) }];
  let cameFrom = {};
  let gScore = { [`${start.x},${start.y}`]: 0 };

  let iterations = 0;
  // Safety cap to prevent infinite loops
  while (openSet.length > 0 && iterations < 1000) {
    iterations++;
    openSet.sort((a, b) => a.f - b.f);
    let current = openSet.shift();

    if (current.x === target.x && current.y === target.y) {
      let path = [];
      let temp = current;
      while (cameFrom[`${temp.x},${temp.y}`]) {
        path.push(temp);
        temp = cameFrom[`${temp.x},${temp.y}`];
      }
      return path.reverse()[0] || start;
    }

    const neighbors = [
      { x: current.x + 1, y: current.y },
      { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 },
      { x: current.x, y: current.y - 1 }
    ];

    for (let neighbor of neighbors) {
      if (grid[neighbor.y] && grid[neighbor.y][neighbor.x] === 0) {
        let tentativeG = gScore[`${current.x},${current.y}`] + 1;
        let neighborKey = `${neighbor.x},${neighbor.y}`;

        if (tentativeG < (gScore[neighborKey] ?? Infinity)) {
          cameFrom[neighborKey] = current;
          gScore[neighborKey] = tentativeG;
          let f = tentativeG + heuristic(neighbor, target);
          if (!openSet.find(n => n.x === neighbor.x && n.y === neighbor.y)) {
            openSet.push({ ...neighbor, g: tentativeG, f });
          }
        }
      }
    }
  }
  return start;
};