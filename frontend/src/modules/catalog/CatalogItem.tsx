import React from 'react';

export default function CatalogItem({ item }: { item: any }) {
  return (
    <div style={{ border: '1px solid #eee', padding: 10, margin: 8 }}>
      <h3>{item.titulo}</h3>
      {item.imagenes?.map((u: any, i: number) => (
        <img key={i} src={u} alt="" style={{ width: 120 }} />
      ))}
    </div>
  );
}
