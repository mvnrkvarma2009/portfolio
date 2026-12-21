// Each lab topic has its own plot. Curves are decorative illustrations, not measured data.
export function Diagram({ index }: { index: number }) {
  return (
    <svg className="plot" viewBox="0 0 420 142" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => {
        const f = i / 21;
        const path = Array.from({ length: 93 }, (_, j) => {
          const t = j / 92,
            a = t * Math.PI * 2;
          let x = 10 + 400 * t,
            y = 71;
          switch (index) {
            case 0:
              y +=
                Math.sin(3 * a + f * 3) * 48 * Math.pow(Math.sin(a / 2), 2) +
                (f - 0.5) * 23;
              break;
            case 1:
              y += Math.tanh(Math.sin(a * 1.5) * 5) * (f - 0.5) * 108;
              break;
            case 2:
              x = 210 + 153 * Math.cos(a + f * 0.8);
              y += 48 * Math.sin(a * 2 + f * 0.9);
              break;
            case 3:
              y += Math.cos(2 * a + f * 1.5) * 46 + Math.sin(6 * a) * 12;
              break;
            case 4:
              x = 210 + Math.cos(a) * 85 + Math.cos(3 * a + f * 3) * 48;
              y += (48 + 12 * Math.cos(f * 6)) * Math.sin(a * 2);
              break;
            default:
              y += (((t * 4) % 1) - 0.5) * 60 * Math.sin(a) + 52 * (f - 0.5);
          }
          return (j ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
        }).join(" ");
        return (
          <path
            key={i}
            d={path}
            stroke={i === 12 ? "#fff" : "#ff4231"}
            opacity={0.24 + 0.72 * f}
            style={{ animationDelay: i * 20 + "ms" }}
          />
        );
      })}
    </svg>
  );
}
