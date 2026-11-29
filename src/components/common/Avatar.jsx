import React from 'react';
import { people } from '../../utils/shared';
export default function Avatar({
  id,
  owner = false,
  size = 36
}) {
  let p = people.find(x => x.id === id) || {
    name: 'Member',
    initials: '?'
  };
  return <span className={'avatar ' + (owner ? 'owner-ring' : '')} title={p.name + (owner ? ' • Event owner' : '')} style={{
    width: size,
    height: size,
    fontSize: size * .29
  }}><span>{p.photo ? <img src={p.photo} alt="" style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        borderRadius: "50%"
      }} /> : p.initials}</span>{owner && <b className="owner-check">✓</b>}</span>;
}
