function landscape() {
  let n = 77;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  return [
    ["#b9dafa", 110, 135, 105, 160, 142, 165, 102, 145, 92, 122, 75, 50, 83],
    ["#8ac1f4", 110, 148, 135, 195, 165, 206, 176, 149, 151, 103, 122, 95, 70],
    ["#579fe6", 142, 162, 187, 213, 202, 230, 204, 207, 188, 144, 150, 118, 98],
    [
      "#2478cd",
      183,
      201,
      229,
      239,
      264,
      260,
      238,
      230,
      210,
      191,
      175,
      142,
      123,
    ],
    [
      "#0956a4",
      218,
      249,
      262,
      277,
      296,
      278,
      268,
      275,
      247,
      219,
      188,
      179,
      149,
    ],
    [
      "#053e82",
      244,
      281,
      296,
      312,
      331,
      309,
      298,
      284,
      268,
      257,
      224,
      214,
      185,
    ],
    [
      "#062e64",
      282,
      304,
      340,
      358,
      357,
      352,
      328,
      308,
      302,
      282,
      267,
      242,
      220,
    ],
  ].map(([color, ...vals], j) => {
    const a = vals as number[];
    let path = "M0 400";
    for (let x = 0; x < 1440; x += 2) {
      const i = Math.floor(x / 120),
        t = x / 120 - i;
      const y =
        a[i] * (1 - t) +
        a[i + 1] * t +
        Math.sin(x * 0.08 + j * 8) * 2 +
        Math.cos(x * 0.022 + j) * 4 +
        rand() * 2;
      path += " L" + x + " " + y.toFixed(1);
      if (j >= 3 && rand() < 0.44) {
        const h = (rand() + 0.16) * (j - 2) ** 2 * 2.2;
        path +=
          " l" +
          [
            -0.09 * h,
            -0.34 * h,
            0.04 * h,
            0,
            -0.04 * h,
            -0.27 * h,
            0.05 * h,
            0,
            0.04 * h,
            -0.39 * h,
            0.085 * h,
            0.55 * h,
            -0.035 * h,
            0,
            0.09 * h,
            0.45 * h,
          ]
            .map((v) => v.toFixed(1))
            .join(" ");
      }
    }
    return <path key={j} fill={String(color)} d={path + "L1440 400Z"} />;
  });
}
const layers = landscape();
export default function Valley() {
  return (
    <svg
      className="valley"
      viewBox="0 0 1440 360"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="light">
          <stop stopColor="#ffdf99" />
          <stop offset="1" stopColor="#fff2cd" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#ffbc58" />
          <stop offset="1" stopColor="#ffe7a7" />
        </linearGradient>
      </defs>
      <ellipse cx="645" cy="155" rx="380" ry="180" fill="url(#light)" />
      <circle cx="645" cy="155" r="62" fill="url(#sun)" />
      <g fill="white" opacity=".68">
        <path d="M370 119 Q470 115 490 107 Q521 97 541 109 L650 117Z M680 139 Q747 132 757 126 Q777 111 806 126 L905 137Z" />
      </g>
      <g fill="none" stroke="#295c99" strokeWidth="2" strokeLinecap="round">
        {[
          [550, 78, 1],
          [590, 53, 0.7],
          [525, 49, 0.55],
          [740, 87, 0.7],
          [770, 70, 0.5],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
            d="M-10 -4Q-2 -3 0 2Q3 -4 10 -6"
          />
        ))}
      </g>
      {layers}
    </svg>
  );
}
