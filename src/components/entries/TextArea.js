import Description from './Description';
import DiagnosticMessage from './Diagnostic';

import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'preact/hooks';

import classnames from 'classnames';

import {
  useDebounce,
  useDiagnosticClass,
  useDisplayedDiagnostic,
  useShowEntryEvent,
  useStaticCallback
} from '../../hooks';

import { isFunction } from 'min-dash';
import Tooltip from './Tooltip';
import { OpenPopupButton } from '../OpenPopupButton';
import { EventContext } from '../../context';
import { isCmdWithChar } from '../util/keyboardUtils';
import translateFallback from '../util/translateFallback';

{ /* Required to break up imports, see https://github.com/babel/babel/issues/15156 */ }

function TextArea(props) {

  const {
    id,
    element,
    label,
    debounce,
    onInput: commitValue,
    value = '',
    disabled,
    monospace,
    onFocus,
    onBlur,
    onPaste,
    autoResize = true,
    placeholder,
    rows = autoResize ? 1 : 2,
    tooltip,
    translate = translateFallback
  } = props;

  const [ localValue, setLocalValue ] = useState(value);

  const ref = useShowEntryEvent(id);
  const containerRef = useRef();

  // keep a live reference to the current value so callbacks captured by the
  // popup (frozen at open time) can compare against the latest value
  const localValueRef = useRef(localValue);
  localValueRef.current = localValue;

  // what the user entered since the last blur, <undefined> if nothing
  const editedValueRef = useRef();

  const { eventBus } = useContext(EventContext);

  const [ isPopupOpen, setIsPopupOpen ] = useState(false);

  const onInput = useCallback(newValue => {
    const newModelValue = newValue === '' ? undefined : newValue;
    commitValue(newModelValue);
  }, [ commitValue ]);

  /**
   * @type { import('min-dash').DebouncedFunction }
   */
  const handleInput = useDebounce(onInput, debounce);

  const handleLocalInput = e => {
    editedValueRef.current = e.target.value;

    if (e.target.value === localValue) {
      return;
    }

    setLocalValue(e.target.value);
    handleInput(e.target.value);
  };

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

    // Trim and handle paste if field is empty or all content is selected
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

  const handleOnKeyDown = e => {
    if (isCmdWithChar(e)) {
      handleInput.flush?.();
    }
  };

  const handlePopupInput = newValue => {
    if (newValue === localValueRef.current) {
      return;
    }

    editedValueRef.current = newValue;
    setLocalValue(newValue);
    handleInput(newValue);
  };

  const handleOpenPopup = () => {
    const isOpen = eventBus.fire('propertiesPanel.openPopup', {
      element,
      entryId: id,
      label,
      onInput: handlePopupInput,
      sourceElement: ref.current,
      value: localValue
    });

    if (isOpen) {
      eventBus.once('propertiesPanelPopup.close', () => {
        handleInput.flush?.();
        setIsPopupOpen(false);
      });
    }

    setIsPopupOpen(isOpen === true);
  };

  useEffect(() => {
    return () => {
      eventBus && eventBus.fire('propertiesPanel.closePopup');
    };
  }, []);

  useEffect(() => {
    if (value === localValue) {
      return;
    }

    // external change overrides what the user entered
    editedValueRef.current = undefined;
    setLocalValue(value);
  }, [ value ]);

  return (
    <div class="bio-properties-panel-textarea">
      <label for={ prefixId(id) } class="bio-properties-panel-label">
        <Tooltip value={ tooltip } forId={ id } element={ element }>
          { label }
        </Tooltip>
      </label>
      <div
        class={ classnames(
          'bio-properties-panel-textarea-container',
          isPopupOpen ? 'popupOpen' : null)
        }
        ref={ containerRef }
      >
        {
          isPopupOpen &&
            <div class="bio-properties-panel-textarea__open-popup-placeholder">
              { translate('Opened in editor') }
            </div>
        }
        <textarea
          ref={ ref }
          id={ prefixId(id) }
          name={ id }
          spellCheck="false"
          class={ classnames(
            'bio-properties-panel-input',
            monospace ? 'bio-properties-panel-input-monospace' : '',
            autoResize ? 'auto-resize' : '')
          }
          onInput={ handleLocalInput }
          onFocus={ onFocus }
          onKeyDown={ handleOnKeyDown }
          onBlur={ handleOnBlur }
          onPaste={ handleOnPaste }
          placeholder={ placeholder }
          rows={ rows }
          value={ localValue }
          disabled={ disabled }
          data-gramm="false"
        />
        {
          eventBus && !disabled &&
            <OpenPopupButton
              onClick={ handleOpenPopup }
              translate={ translate }
            />
        }
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {object} props.element
 * @param {string} props.id
 * @param {string} props.description
 * @param {boolean} props.debounce
 * @param {string} props.label
 * @param {Function} props.getValue
 * @param {Function} props.setValue
 * @param {Function} props.onFocus
 * @param {Function} props.onBlur
 * @param {Function} props.onPaste
 * @param {number} props.rows
 * @param {boolean} props.monospace
 * @param {import('../util/diagnostics').ValidateFunction} [props.validate]
 * @param {boolean} [props.disabled]
 * @param {Function} [props.translate]
 */
export default function TextAreaEntry(props) {
  const {
    element,
    id,
    description,
    debounce,
    label,
    getValue,
    setValue,
    rows,
    monospace,
    disabled,
    validate,
    onFocus,
    onBlur,
    onPaste,
    placeholder,
    autoResize,
    tooltip,
    translate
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
      <TextArea
        id={ id }
        key={ element }
        label={ label }
        value={ value }
        onInput={ onInput }
        onFocus={ onFocus }
        onBlur={ onBlur }
        onPaste={ onPaste }
        rows={ rows }
        debounce={ debounce }
        monospace={ monospace }
        disabled={ disabled }
        placeholder={ placeholder }
        autoResize={ autoResize }
        tooltip={ tooltip }
        translate={ translate }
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
