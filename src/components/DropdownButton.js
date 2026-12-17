import {
  useEffect,
  useRef,
  useState
} from 'preact/hooks';

import classnames from 'classnames';

{ /* Required to break up imports, see https://github.com/babel/babel/issues/15156 */ }

/**
 *
 * @param {object} props
 * @param {string} [props.class]
 * @param {import('preact').Component[]} [props.menuItems]
 * @returns
 */
export function DropdownButton(props) {
  const {
    class: className,
    children,
    menuItems = []
  } = props;

  const dropdownRef = useRef(null);
  const menuRef = useRef(null);

  // element that had focus when the menu was opened (usually the trigger)
  const triggerRef = useRef(null);

  const [ open, setOpen ] = useState(false);
  const close = () => setOpen(false);

  function onDropdownToggle(event) {
    if (menuRef.current && menuRef.current.contains(event.target)) {
      return;
    }

    event.stopPropagation();

    if (!open) {
      triggerRef.current = getFocusedTrigger();
    }

    setOpen(open => !open);
  }

  function onActionClick(event, action) {
    event.stopPropagation();

    close();

    // Move focus back to the trigger before the action runs, so that
    // dialogs opened by the action restore focus to it once closed.
    restoreFocus();

    action();
  }

  /**
   * Return the focused element if it is part of the trigger
   * (inside the dropdown, but not inside the menu).
   *
   * @returns {Element|null}
   */
  function getFocusedTrigger() {
    const { activeElement } = document;

    if (
      dropdownRef.current.contains(activeElement) &&
      !menuRef.current.contains(activeElement)
    ) {
      return activeElement;
    }

    return null;
  }

  /**
   * The menu is about to be hidden. If it holds focus, move focus back
   * to the trigger, so it does not fall back to <body>.
   */
  function restoreFocus() {
    const trigger = triggerRef.current;

    triggerRef.current = null;

    if (trigger && trigger.isConnected && menuRef.current.contains(document.activeElement)) {
      trigger.focus();
    }
  }

  useGlobalClick([ dropdownRef.current ], () => close());

  // render menu in the top layer, so it is neither clipped by
  // scroll containers nor covered by surrounding UI
  useEffect(() => {
    const menu = menuRef.current;

    if (open) {
      menu.showPopover();
    }

    return () => {
      if (menu.matches(':popover-open')) {
        menu.hidePopover();
      }
    };
  }, [ open ]);

  return (
    <div
      class={ classnames('bio-properties-panel-dropdown-button', { open }, className) }
      onClick={ onDropdownToggle }
      ref={ dropdownRef }
    >
      { children }
      <div class="bio-properties-panel-dropdown-button__menu" popover="manual" ref={ menuRef }>
        { menuItems.map((item, index) => (
          <MenuItem onClick={ onActionClick } item={ item } key={ index } />
        )) }
      </div>
    </div>
  );
}

function MenuItem({ item, onClick }) {
  if (item.separator) {
    return <div class="bio-properties-panel-dropdown-button__menu-item bio-properties-panel-dropdown-button__menu-item--separator" />;
  }

  if (item.action) {
    return (<button
      type="button"
      class="bio-properties-panel-dropdown-button__menu-item bio-properties-panel-dropdown-button__menu-item--actionable"
      onClick={ event => onClick(event, item.action) }
    >
      {item.entry}
    </button>);
  }

  return <div
    class="bio-properties-panel-dropdown-button__menu-item"
  >
    {item.entry}
  </div>;
}

/**
 *
 * @param {Array<null | Element>} ignoredElements
 * @param {Function} callback
 */
function useGlobalClick(ignoredElements, callback) {
  useEffect(() => {

    /**
     * @param {MouseEvent} event
     */
    function listener(event) {
      if (ignoredElements.some(element => element && element.contains(event.target))) {
        return;
      }

      callback();
    }

    document.addEventListener('click', listener, { capture: true });

    return () => document.removeEventListener('click', listener, { capture: true });
  }, [ ...ignoredElements, callback ]);
}
