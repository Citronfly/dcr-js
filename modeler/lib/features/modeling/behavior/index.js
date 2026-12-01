import AdaptiveLabelPositioningBehavior from './AdaptiveLabelPositioningBehavior';
import AppendBehavior from './AppendBehavior';
import AssociationBehavior from './AssociationBehavior';
import FixHoverBehavior from './FixHoverBehavior';
import ImportDockingFix from './ImportDockingFix';
import LabelBehavior from './LabelBehavior';
import UnclaimIdBehavior from './UnclaimIdBehavior';
import EmptyTextBoxBehavior from './EmptyTextBoxBehavior';
import replaceElementBehaviour from './ReplaceElementBehaviour';

export default {
  __init__: [
    'adaptiveLabelPositioningBehavior',
    'appendBehavior',
    'associationBehavior',
    'fixHoverBehavior',
    'importDockingFix',
    'labelBehavior',
    'unclaimIdBehavior',
    'emptyTextBoxBehavior',
    //'replaceElementBehaviour'
  ],
  adaptiveLabelPositioningBehavior: [ 'type', AdaptiveLabelPositioningBehavior ],
  appendBehavior: [ 'type', AppendBehavior ],
  associationBehavior: [ 'type', AssociationBehavior ],
  fixHoverBehavior: [ 'type', FixHoverBehavior ],
  importDockingFix: [ 'type', ImportDockingFix ],
  labelBehavior: [ 'type', LabelBehavior ],
  unclaimIdBehavior: [ 'type', UnclaimIdBehavior ],
  emptyTextBoxBehavior: [ 'type', EmptyTextBoxBehavior ],
  //replaceElementBehaviour: [ 'type', replaceElementBehaviour]
};
