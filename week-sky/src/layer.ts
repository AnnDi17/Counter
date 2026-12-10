export interface PlacedBody {
  id: string;
  signIndex: number;
}

export interface SignLayer {
  inSign: string[];
  sextile: string[];
  quadrature: string[];
  trine: string[];
  opposition: string[];
}

export function touchesSign(signIndexes: readonly number[], selected: number): boolean {
  return signIndexes.some((index) => index === selected);
}

export function signLayer(bodies: readonly PlacedBody[], selected: number): SignLayer {
  const layer: SignLayer = {
    inSign: [],
    sextile: [],
    quadrature: [],
    trine: [],
    opposition: [],
  };
  for (const body of bodies) {
    let distance = (body.signIndex - selected) % 12;
    if (distance < 0) distance += 12;
    const circular = Math.min(distance, 12 - distance);
    if (circular === 0) layer.inSign.push(body.id);
    else if (circular === 2) layer.sextile.push(body.id);
    else if (circular === 3) layer.quadrature.push(body.id);
    else if (circular === 4) layer.trine.push(body.id);
    else if (circular === 6) layer.opposition.push(body.id);
  }
  return layer;
}
