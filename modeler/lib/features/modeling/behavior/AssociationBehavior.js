import inherits from 'inherits-browser';

import CommandInterceptor from 'diagram-js/lib/command/CommandInterceptor';

import { is } from '../../../util/ModelUtil';


/**
 * Re-layouts associations attached to a relation whenever
 * that relation changes its shape.
 */
export default function AssociationBehavior(eventBus, modeling) {

  CommandInterceptor.call(this, eventBus);

  this.postExecuted([
    'connection.layout',
    'connection.updateWaypoints',
    'connection.move'
  ], function(event) {
    var connection = event.context.connection;

    if (!is(connection, 'dcr:Relation')) {
      return;
    }

    connection.incoming.concat(connection.outgoing).forEach(function(association) {
      if (is(association, 'dcr:Association')) {
        modeling.layoutConnection(association);
      }
    });
  });
}

inherits(AssociationBehavior, CommandInterceptor);

AssociationBehavior.$inject = [
  'eventBus',
  'modeling'
];
