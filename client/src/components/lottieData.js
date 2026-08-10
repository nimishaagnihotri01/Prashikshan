export const emptyStateAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 90,
  w: 160,
  h: 160,
  nm: "empty-orbit",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "orbit",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 90, s: [360] }] },
        p: { a: 0, k: [80, 80, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "el",
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [86, 86] },
          nm: "ring",
        },
        {
          ty: "st",
          c: { a: 0, k: [0.486, 0.227, 0.929, 1] },
          o: { a: 0, k: 42 },
          w: { a: 0, k: 3 },
          lc: 2,
          lj: 2,
        },
        {
          ty: "el",
          p: { a: 0, k: [43, 0] },
          s: { a: 0, k: [14, 14] },
          nm: "dot",
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.024, 0.714, 0.831, 1] },
          o: { a: 0, k: 90 },
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "core",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [80, 80, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [85, 85, 100] },
            { t: 45, s: [108, 108, 100] },
            { t: 90, s: [85, 85, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: "el",
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [52, 52] },
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.231, 0.51, 0.965, 1] },
          o: { a: 0, k: 64 },
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
  ],
};

export const loadingAnimation = {
  ...emptyStateAnimation,
  nm: "loading-orbit",
};
