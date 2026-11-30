import {
  useCallback,
  useContext,
  useState
} from 'preact/hooks';

import classnames from 'classnames';

import { isFunction } from 'min-dash';

import {
  ArrowIcon,
  DeleteIcon,
} from '../icons';

import { PropertiesPanelContext } from '../../context';

import { useLayoutState } from '../../hooks';

import translateFallback from '../util/translateFallback';

{ /* Required to break up imports, see https://github.com/babel/babel/issues/15156 */ }


export default function CollapsibleEntry(props) {
  const {
    element,
    entries = [],
    id,
    label,
    open: shouldOpen,
    persistOpen = false,
    remove,
    translate = translateFallback
  } = props;

  const [ localOpen, setLocalOpen ] = useState(shouldOpen);
  const [ persistedOpen, setPersistedOpen ] = useLayoutState(
    [ 'entries', id, 'open' ],
    shouldOpen
  );

  const [ open, setOpen ] = persistOpen
    ? [ persistedOpen, setPersistedOpen ]
    : [ localOpen, setLocalOpen ];

  const toggleOpen = () => setOpen(!open);

  const { onShow } = useContext(PropertiesPanelContext);

  const propertiesPanelContext = {
    ...useContext(PropertiesPanelContext),
    onShow: useCallback(() => {
      setOpen(true);

      if (isFunction(onShow)) {
        onShow();
      }
    }, [ onShow, setOpen ])
  };


  const placeholderLabel = translate('<empty>');

  const hasEntries = entries.length > 0;

  return (
    <div
      data-entry-id={ id }
      class={ classnames(
        'bio-properties-panel-collapsible-entry',
        open ? 'open' : ''
      ) }>
      <div class="bio-properties-panel-collapsible-entry-header" onClick={ hasEntries ? toggleOpen : null }>
        <div
          class={ classnames(
            'bio-properties-panel-collapsible-entry-header-title',
            !label && 'empty'
          ) }>
          { label || placeholderLabel }
        </div>
        { hasEntries && (
          <button
            type="button"
            title={ translate('Toggle list item') }
            class="bio-properties-panel-arrow  bio-properties-panel-collapsible-entry-arrow"
          >
            <ArrowIcon class={ open ? 'bio-properties-panel-arrow-down' : 'bio-properties-panel-arrow-right' } />
          </button>
        ) }
        {
          remove
            ?
            (
              <button type="button" title={ translate('Delete item') } class="bio-properties-panel-remove-entry" onClick={ remove }>
                <DeleteIcon />
              </button>
            )
            : null
        }
      </div>
      <div class={ classnames(
        'bio-properties-panel-collapsible-entry-entries',
        open ? 'open' : ''
      ) }>
        <PropertiesPanelContext.Provider value={ propertiesPanelContext }>
          {
            entries.map(entry => {
              const {
                component: Component,
                id
              } = entry;

              return (
                <Component
                  { ...entry }
                  element={ element }
                  key={ id } />
              );
            })
          }
        </PropertiesPanelContext.Provider>
      </div>
    </div>
  );
}