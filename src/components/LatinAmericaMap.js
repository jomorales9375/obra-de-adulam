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

const Markers = ({ inset = false }) => (
  <g className="aan-map-markers" aria-hidden="true">
    {LATIN_AMERICA_MAP.markers.map((marker, index) => {
      const x = inset ? marker.ix : marker.x;
      const y = inset ? marker.iy : marker.y;
      return (
        <g
          key={`${inset ? 'in' : 'map'}-${marker.id}`}
          className="aan-marker"
          style={{ '--aan-marker-delay': `${180 + index * 90}ms` }}
          transform={`translate(${x} ${y})`}
        >
          <circle className="aan-marker-pulse" r={inset ? 7 : 4.2} />
          <circle className="aan-marker-core" r={inset ? 3.4 : 2.3} />
        </g>
      );
    })}
  </g>
);

const LatinAmericaMap = () => (
  <div className="aan-map">
    <div className="aan-map-stage">
      <figure className="aan-map-continent">
        <svg
          viewBox={LATIN_AMERICA_MAP.viewBox}
          role="img"
          aria-labelledby="aan-map-title aan-map-desc"
        >
          <title id="aan-map-title">Mapa ilustrativo de Latinoamérica</title>
          <desc id="aan-map-desc">
            Mapa de Latinoamérica con énfasis en Centroamérica. El Salvador, Honduras y
            Nicaragua aparecen destacados. Los marcadores son decorativos e ilustrativos.
          </desc>
          <rect className="aan-map-sea" width="720" height="980" />
          <g className="aan-map-land">
            {LATIN_AMERICA_MAP.countries.map((country) => (
              <path
                key={country.id}
                d={country.d}
                className={country.highlight ? 'is-highlight' : undefined}
              />
            ))}
          </g>
          <circle
            className="aan-map-focus"
            cx={LATIN_AMERICA_MAP.focus.x}
            cy={LATIN_AMERICA_MAP.focus.y}
            r="28"
          />
          <Markers />
        </svg>
        <figcaption>Latinoamérica</figcaption>
      </figure>

      <figure className="aan-map-inset">
        <svg
          viewBox={LATIN_AMERICA_MAP.insetViewBox}
          role="img"
          aria-label="Detalle ilustrativo de Centroamérica, con El Salvador, Honduras y Nicaragua destacados"
        >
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
          <Markers inset />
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
        <figcaption>Centroamérica</figcaption>
      </figure>
    </div>

    <ul className="aan-map-legend">
      {COUNTRIES.map((country) => (
        <li key={country.code}>
          <Flag code={country.code} title={`Bandera de ${country.name}`} />
          <span>{country.name}</span>
        </li>
      ))}
    </ul>

    <p className="aan-map-note">
      Los marcadores son ilustrativos y no representan ubicaciones individuales
      verificadas de alcance del ministerio.
    </p>
  </div>
);

export default LatinAmericaMap;
