import Description from './Description';
import DiagnosticMessage from './Diagnostic';
import Tooltip from './Tooltip';

import {
  useCallback,
  useEffect,
  useRef,
  useState
} from 'preact/hooks';

import classnames from 'classnames';

import { isFunction } from 'min-dash';

import {
  useDebounce,
  useDiagnosticClass,
  useDisplayedDiagnostic,
  useShowEntryEvent,
  useStaticCallback
} from '../../hooks';
import { isCmdWithChar } from '../util/keyboardUtils';

{ /* Required to break up imports, see https://github.com/babel/babel/issues/15156 */ }

function Textfield(props) {

  const {
    debounce,
    disabled = false,
    id,
    label,
    onInput: commitValue,
    onFocus,
    onBlur,
    onPaste,
    placeholder,
    value = '',
    tooltip
  } = props;

  const [ localValue, setLocalValue ] = useState(value || '');

  const ref = useShowEntryEvent(id);

  // what the user entered since the last blur, <undefined> if nothing
  const editedValueRef = useRef();

  const onInput = useCallback(newValue => {
    const newModelValue = newValue === '' ? undefined : newValue;
    commitValue(newModelValue);
  }, [ commitValue ]);

  /**
   * @type { import('min-dash').DebouncedFunction }
   */
  const handleInput = useDebounce(onInput, debounce);

  const handleOnBlur = e => {
    const editedValue = editedValueRef.current;

    // trim and commit on blur, but only what the user edited
    if (editedValue !== undefined) {
      const trimmedValue = editedValue.trim();

      editedValueRef.current = undefined;
      handleInput.cancel?.();
      onInput(trimmedValue);
      setLocalValue(trimmedValue);
    }

    if (onBlur) {
      onBlur(e);
    }
  };

  const handleOnPaste = e => {
    const input = e.target;
    const isFieldEmpty = !input.value;
    const isAllSelected = input.selectionStart === 0 && input.selectionEnd === input.value.length;

    // Trim and handle paste if field is empty or all content is selected (overwrite)
    if (isFieldEmpty || isAllSelected) {
      const trimmedValue = e.clipboardData.getData('text').trim();

      editedValueRef.current = trimmedValue;
      setLocalValue(trimmedValue);
      handleInput(trimmedValue);

      if (onPaste) {
        onPaste(e);
      }

      e.preventDefault();
      return;
    }

    // Allow default paste behavior for normal text editing
    if (onPaste) {
      onPaste(e);
    }
  };

  const handleLocalInput = e => {
    editedValueRef.current = e.target.value;

    if (e.target.value === localValue) {
      return;
    }

    setLocalValue(e.target.value);
    handleInput(e.target.value);
  };

  useEffect(() => {
    if (value === localValue) {
      return;
    }

    // external change overrides what the user entered
    editedValueRef.current = undefined;
    setLocalValue(value);
  }, [ value ]);

  const handleOnKeyDown = e => {
    if (isCmdWithChar(e)) {
      handleInput.flush?.();
    }
  };

  return (
    <div class="bio-properties-panel-textfield">
      <label for={ prefixId(id) } class="bio-properties-panel-label">
        <Tooltip value={ tooltip } forId={ id } element={ props.element }>
          { label }
        </Tooltip>
      </label>
      <input
        ref={ ref }
        id={ prefixId(id) }
        type="text"
        name={ id }
        spellCheck="false"
        autoComplete="off"
        disabled={ disabled }
        class="bio-properties-panel-input"
        onInput={ handleLocalInput }
        onFocus={ onFocus }
        onKeyDown={ handleOnKeyDown }
        onBlur={ handleOnBlur }
        onPaste={ handleOnPaste }
        placeholder={ placeholder }
        value={ localValue } />
    </div>
  );
}

/**
 * @param {Object} props
 * @param {Object} props.element
 * @param {String} props.id
 * @param {String} props.description
 * @param {Boolean} props.debounce
 * @param {Boolean} props.disabled
 * @param {String} props.label
 * @param {Function} props.getValue
 * @param {Function} props.setValue
 * @param {Function} props.onFocus
 * @param {Function} props.onBlur
 * @param {string|import('preact').Component} props.tooltip
 * @param {import('../util/diagnostics').ValidateFunction} props.validate
 */
export default function TextfieldEntry(props) {
  const {
    element,
    id,
    description,
    debounce,
    disabled,
    label,
    getValue,
    setValue,
    validate,
    onFocus,
    onBlur,
    onPaste,
    placeholder,
    tooltip
  } = props;

  const [ localDiagnostic, setLocalDiagnostic ] = useState(null);

  let value = getValue(element);

  useEffect(() => {
    if (isFunction(validate)) {
      const newValidationError = validate(value) || null;

      setLocalDiagnostic(newValidationError);
    }
  }, [ value, validate ]);

  const onInput = useStaticCallback((newValue) => {
    const value = getValue(element);

    if (newValue !== value) {
      let newValidationError = null;

      if (isFunction(validate)) {
        newValidationError = validate(newValue) || null;
      }

      setValue(newValue, newValidationError);
      setLocalDiagnostic(newValidationError);
    }
  });

  // most severe wins, externally provided diagnostics win ties
  const diagnostic = useDisplayedDiagnostic(id, [ localDiagnostic ]);
  const diagnosticClass = useDiagnosticClass(diagnostic);

  return (
    <div
      class={ classnames(
        'bio-properties-panel-entry',
        diagnosticClass)
      }
      data-entry-id={ id }>
      <Textfield
        debounce={ debounce }
        disabled={ disabled }
        id={ id }
        key={ element }
        label={ label }
        onInput={ onInput }
        onFocus={ onFocus }
        onBlur={ onBlur }
        onPaste={ onPaste }
        placeholder={ placeholder }
        value={ value }
        tooltip={ tooltip }
        element={ element } />
      <DiagnosticMessage diagnostic={ diagnostic } forId={ id } element={ element } />
      <Description forId={ id } element={ element } value={ description } />
    </div>
  );
}

export function isEdited(node) {
  return node && !!node.value;
}


// helpers /////////////////

function prefixId(id) {
  return `bio-properties-panel-${ id }`;
}