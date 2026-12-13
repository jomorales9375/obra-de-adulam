import React from 'react';

const OptionPicker = ({ product, selected, onChange }) => {
  const options = product?.options || [];
  const variants = product?.variants?.nodes || [];

  const valueAvailable = (optionName, value) =>
    variants.some((variant) => {
      if (!variant.availableForSale) return false;
      return (variant.selectedOptions || []).every((option) => {
        if (option.name === optionName) return option.value === value;
        if (!selected[option.name]) return true;
        return option.value === selected[option.name];
      });
    });

  return options
    .filter((option) => !(option.values || []).every((value) => value === 'Default Title'))
    .map((option) => (
      <fieldset key={option.name} className="tienda-option-group">
        <legend>{option.name}</legend>
        <div className="tienda-options">
          {(option.values || []).map((value) => {
            const available = valueAvailable(option.name, value);
            return (
              <button
                key={value}
                type="button"
                className="tienda-option"
                aria-pressed={selected[option.name] === value}
                disabled={!available && selected[option.name] !== value}
                onClick={() => onChange({ ...selected, [option.name]: value })}
              >
                {value}
                {!available ? <span className="sr-only">, agotado</span> : null}
              </button>
            );
          })}
        </div>
      </fieldset>
    ));
};

export default OptionPicker;
