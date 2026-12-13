import React from 'react';
import LATIN_AMERICA_MAP from '../config/latinAmericaMap';
import './LatinAmericaMap.css';

const Flag = ({ code, title }) => {
  if (code === 'SLV') {
    return (
      <svg className="aan-flag" viewBox="0 0 36 24" role="img" aria-label={title}>
        <rect width="36" height="24" fill="#0f47af" />
        <rect y="8" width="36" height="8" fill="#fff" />
        <circle cx="18" cy="12" r="2.1" fill="#c9a227" />
      </svg>
    );
  }
  if (code === 'HND') {
    return (
      <svg className="aan-flag" viewBox="0 0 36 24" role="img" aria-label={title}>
        <rect width="36" height="24" fill="#0073cf" />
        <rect y="8" width="36" height="8" fill="#fff" />
        <g fill="#0073cf">
          <circle cx="14.5" cy="10.4" r="0.7" />
          <circle cx="18" cy="10.4" r="0.7" />
          <circle cx="21.5" cy="10.4" r="0.7" />
          <circle cx="16.2" cy="13.6" r="0.7" />
          <circle cx="19.8" cy="13.6" r="0.7" />
        </g>
      </svg>
    );
  }
  return (
    <svg className="aan-flag" viewBox="0 0 36 24" role="img" aria-label={title}>
      <rect width="36" height="24" fill="#0067c6" />
      <rect y="8" width="36" height="8" fill="#fff" />
      <path d="M18 9.4 20.4 14.2h-4.8Z" fill="#6aa7d8" />
    </svg>
  );
};

const COUNTRIES = [
  { code: 'SLV', name: 'El Salvador' },
  { code: 'HND', name: 'Honduras' },
  { code: 'NIC', name: 'Nicaragua' },
];

const FLAGGED = new Set(['SLV', 'HND', 'NIC']);

export const CountryFlags = ({ countries = COUNTRIES, label }) => (
  <div className="aan-reached">
    {label ? <p className="aan-reached-label">{label}</p> : null}
    <ul className="aan-map-legend">
      {countries.map((country) => {
        const item = typeof country === 'string' ? { code: country, name: country } : country;
        return (
          <li key={item.code || item.name}>
            {FLAGGED.has(item.code) ? (
              <Flag code={item.code} title={`Bandera de ${item.name}`} />
            ) : null}
            <span>{item.name}</span>
          </li>
        );
      })}
    </ul>
  </div>
);

const LatinAmericaMap = () => (
  <figure className="aan-map">
    <svg
      viewBox={LATIN_AMERICA_MAP.insetViewBox}
      role="img"
      aria-labelledby="aan-map-title aan-map-desc"
    >
      <title id="aan-map-title">Mapa ilustrativo de Centroamérica</title>
      <desc id="aan-map-desc">
        Mapa de Centroamérica con El Salvador, Honduras y Nicaragua destacados. Los
        marcadores son decorativos e ilustrativos.
      </desc>
      <rect className="aan-map-sea" width="420" height="460" />
      <g className="aan-map-land">
        {LATIN_AMERICA_MAP.inset.map((country) => (
          <path
            key={`inset-${country.id}`}
            d={country.d}
            className={country.highlight ? 'is-highlight' : undefined}
          />
        ))}
      </g>
      <g className="aan-map-markers" aria-hidden="true">
        {LATIN_AMERICA_MAP.markers.map((marker, index) => (
          <g
            key={marker.id}
            className="aan-marker"
            style={{ '--aan-marker-delay': `${160 + index * 80}ms` }}
            transform={`translate(${marker.ix} ${marker.iy})`}
          >
            <circle className="aan-marker-pulse" r="7" />
            <circle className="aan-marker-core" r="3.3" />
          </g>
        ))}
      </g>
      {COUNTRIES.map((country) => {
        const label = LATIN_AMERICA_MAP.labels[country.code];
        return (
          <text
            key={`label-${country.code}`}
            className="aan-map-label"
            x={label.x}
            y={label.y}
            textAnchor="middle"
          >
            {country.name}
          </text>
        );
      })}
    </svg>
    <figcaption className="aan-map-note">
      Los marcadores son ilustrativos y no representan ubicaciones individuales
      verificadas de alcance del ministerio.
    </figcaption>
  </figure>
);

export default LatinAmericaMap;
