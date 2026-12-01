import { is } from '../../util/ModelUtil';

import {
  getMid,
  asTRBL,
} from 'diagram-js/lib/layout/LayoutUtil';

import {
  findFreePosition,
  generateGetNextPosition,
  getConnectedDistance
} from 'diagram-js/lib/features/auto-place/AutoPlaceUtil';


/**
 * Find the new position for the target element to
 * connect to source.
 *
 * @param  {djs.model.Shape} source
 * @param  {djs.model.Shape} element
 *
 * @return {Point}
 */
export function getNewShapePosition(source, element) {

  if (is(element, 'dcr:Event')) {
    return getFlowNodePosition(source, element);
  }

  if (is(element, 'dcr:TextAnnotation')) {
    return getTextAnnotationPosition(source, element);
  }
}

/**
 * Place annotations above and to the right of what they describe.
 * Relations are annotated above the events they connect, so the
 * annotation does not end up on top of one of them.
 */
export function getTextAnnotationPosition(source, element) {

  var position;

  if (source.waypoints) {
    var mid = getMid(source),
        top = Math.min(mid.y, source.source.y, source.target.y);

    position = {
      x: mid.x + element.width / 2,
      y: top - 50 - element.height / 2
    };
  } else {
    var sourceTrbl = asTRBL(source);

    position = {
      x: sourceTrbl.right + element.width / 2 + 30,
      y: sourceTrbl.top - 50 - element.height / 2
    };
  }

  var nextPositionDirection = {
    y: {
      margin: -30,
      minDistance: 20
    }
  };

  return findFreePosition(source, element, position, generateGetNextPosition(nextPositionDirection));
}

/**
 * Always try to place element right of source;
 * compute actual distance from previous nodes in flow.
 */
export function getFlowNodePosition(source, element) {

  var sourceTrbl = asTRBL(source);
  var sourceMid = getMid(source);

  var horizontalDistance = getConnectedDistance(source, {
    filter: function(connection) {
      return is(connection, 'dcr:Relation');
    }
  });

  var margin = 30,
      minDistance = 80,
      orientation = 'left';

  var position = {
    x: sourceTrbl.right + horizontalDistance + element.width / 2,
    y: sourceMid.y + getVerticalDistance(orientation, minDistance)
  };

  var nextPositionDirection = {
    y: {
      margin: margin,
      minDistance: minDistance
    }
  };

  return findFreePosition(source, element, position, generateGetNextPosition(nextPositionDirection));
}


function getVerticalDistance(orientation, minDistance) {
  if (orientation.indexOf('top') != -1) {
    return -1 * minDistance;
  } else if (orientation.indexOf('bottom') != -1) {
    return minDistance;
  } else {
    return 0;
  }
}