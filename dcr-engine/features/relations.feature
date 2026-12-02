Feature: DCR relations
  Expected results follow the operational semantics of DCR graphs.
  Condition, response, include and exclude: Hildebrandt and Mukkamala,
  PLACES 2010 (EPTCS 69, 2011), Definitions 3 and 4. Milestones:
  Hildebrandt, Mukkamala and Slaats, "Nested Dynamic Condition Response
  Graphs", FSEN 2011 (LNCS 7141).
  Executing e: Ex' = Ex + {e}, Re' = (Re - {e}) + e*->,
  In' = (In + e->+) - e->% (2010, Definition 4).
  e is enabled iff e is included, every included condition of e is
  executed, and no included milestone of e is pending.
  Every scenario runs against the plain API and the S-API used by the app.

  Scenario Outline: A condition blocks its target until it has been executed (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is a condition for "B"
    Then "B" is not enabled
    When "A" is executed
    Then "B" is enabled

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: An excluded condition does not block (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is a condition for "B"
    And "A" is initially excluded
    Then "B" is enabled

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: A response makes its target pending until it is executed (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is a response for "B"
    When "A" is executed
    Then "B" is pending
    And the graph is not accepting
    When "B" is executed
    Then "B" is not pending
    And the graph is accepting

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: A self-response leaves the event pending after it runs (<api>)
    Given the API is "<api>"
    And a graph with events "A"
    And "A" is a response for "A"
    When "A" is executed
    Then "A" is pending

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: An excluded event is not enabled until it is included (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is an include for "B"
    And "B" is initially excluded
    Then "B" is not enabled
    When "A" is executed
    Then "B" is enabled

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: An exclude disables its target (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is an exclude for "B"
    When "A" is executed
    Then "B" is not enabled

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: A self-exclude lets an event run at most once (<api>)
    Given the API is "<api>"
    And a graph with events "A"
    And "A" is an exclude for "A"
    When "A" is executed
    Then "A" is not enabled

    Examples:
      | api   |
      | plain |
      | S     |

  # Not covered by the 2010 paper: there, one event can't both include and
  # exclude the same target (Definition 3 makes it a partial map, see p. 64).
  # If it could, the Definition 4 formula would make the exclude win. The
  # engine applies includes last, so the include wins. This scenario records
  # the engine's current choice. To be confirmed with the maintainer.
  Scenario Outline: When an event both includes and excludes a target, the include wins (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is an include for "B"
    And "A" is an exclude for "B"
    And "B" is initially excluded
    When "A" is executed
    Then "B" is enabled

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: A pending milestone blocks its target until it is executed (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is a milestone for "B"
    And "A" is initially pending
    Then "B" is not enabled
    When "A" is executed
    Then "B" is enabled

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: An excluded pending milestone does not block (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is a milestone for "B"
    And "A" is initially pending
    And "A" is initially excluded
    Then "B" is enabled

    Examples:
      | api   |
      | plain |
      | S     |

  Scenario Outline: Executing an event records it and an exclude removes the target from the included set (<api>)
    Given the API is "<api>"
    And a graph with events "A, B"
    And "A" is an exclude for "B"
    Then "B" is included
    When "A" is executed
    Then "A" has been executed
    And "B" is not included

    Examples:
      | api   |
      | plain |
      | S     |
