---
title: Ply Planning Parameters
description: Detailed reference for FiberArt ply planning parameters including fixed-angle, geodesic, steered paths, boundary extension, and linking policies.
comments: true
---

## Placement Path Definition

To explain the ply parameters more intuitively, let's take a single path placed on a flat plate as an example to illustrate some key parameters:

![layuppath](/user_guides/images/FiberArtParameterSpecification.png)

Points 1-12 in the figure define the key points of a typical placement head path. The interval between two key points is a key interval, and there are parameters for the distance and speed of different intervals.

### Key Point Definitions
- 1: Approach point to the mandrel surface, also the path start point;
- 2: Contact point with the mandrel surface;
- 3: Deceleration point;
- 4: Restart point, the number following the 'R' indicates the prepreg tow to be restarted;
- 5: Entry into the placement area boundary (PlyStartBoundary);
- 6: Acceleration point, high-speed regular placement begins after the roller presses the tow;
- 7: Deceleration point, approaching the cutting position, low-speed placement begins;
- 8: Cutting point, the number following the 'C' indicates the prepreg tow to be cut;
- 9: Acceleration point, high-speed regular placement resumes after cutting;
- 10: Exit from the placement area boundary (PlyEndBoundary);
- 11: Detach point, preparing to leave the mandrel surface;
- 12: Departure point, a certain distance above the mandrel surface, also the endpoint of this path;

The positions of the above key points are calculated from the parameters given in the `Range Definitions` below.

### Range Definitions {#range-definition}
- 1-2, 11-12: Endpoint Lift Distance;
- 2-4: Lead Distance;
- 4–5 is the TCP travel during restart. At a restart speed ratio of 100%, it equals the physical restart distance;
- 8-10: Cutting Distance;
- 3-4, 5-6, 7-8, 8-9: Restart/Cutting speed control range;

:::caution[Attention]
The Restart/Cutting speed control range should be less than the 2-4 Lead Distance and the 8-10 Cutting Distance.
:::

- 10-11: Lag Distance;

### Speed Definitions
- Restart Speed: Speed in the 3-6 and 7-9 intervals;
- Placement Speed: Speed in the 6-7 and 9-11 intervals;
- Idle Speed: Speed in all other intervals (1-3, 11-12, etc.);

## Path Linking Strategy {#link-path-policy}

The centerline of each set of prepreg tows is its placement path (also known as the Head Path). How to calculate the transition path between the endpoint of the previous set of placement paths and the start point of the next set is the problem that the path linking strategy aims to solve. The software provides nine strategies, which can be roughly divided into four categories:

### Straight-Line Linking

#### Straight

Under this strategy, the endpoint of the previous path and the start point of the next path are connected by a straight line.

![StraightLink](/user_guides/images/LinkPolicyStraight.png)

This strategy is simple to calculate and maximizes robot movement performance, but it is only suitable for flat surfaces; otherwise, the transition path may collide with the model.

#### StraightJointSpace

Similar to `Straight`, the endpoint of the previous path and the start point of the next path are connected directly, but the transition path is generated in joint space, suitable for equipment that cannot move in straight lines in Cartesian space.

### Linking Paths on the Layup Surface

These two strategies calculate the linking path on the layup surface and lift it along the surface normal by a certain distance (defined by `Planner/Lift Distance`). They suit parts with strongly curved surfaces.

#### OffsetShortestPathOnLayupSurface

Computes the shortest path (geodesic) between the two endpoints on the layup surface, then offsets it along the surface normal.

#### OffsetProjectedPathOnLayupSurface

Projects the endpoints onto the layup surface, connects them with a line, projects the line back onto the surface, and offsets it along the normal.

### Linking Paths on the Envelope

The envelope is a simplified surface surrounding the placement area. Linking paths generated on the envelope do not touch the part surface, which suits parts whose placement surface is so curved that a transition path cannot be placed directly on it.

#### ShortestPathOnEnvelope

Computes the shortest path between the two endpoints on the envelope.

#### ProjectedPathOnEnvelope

Projects the endpoints onto the envelope and connects them with a line projected back onto the envelope.

Before using an envelope strategy, choose an envelope node in **Post Processing → Envelope Node** of the ply parameter editor; if the envelope node is modified, set it again.

### ReverseCurrentHeadPath

Under this strategy, after the placement head reaches the endpoint of the path, the placement path just completed is reversed and offset a certain distance in the surface normal direction (this distance is defined by `Planner/Lift Distance`) to generate a transition connection path parallel to the original placement path. Sampling is performed on this path at given intervals (defined by `Post-processing Parameters/Adjacent Points Distance`) until the position near the start point of the next set of placement paths is reached, and then movement occurs via linear interpolation.

The following example assumes `A-B` and `C-D` are adjacent sets of placement head paths.

![CStringerStraightLink](/user_guides/images/fiberart_cstringer_straight_link.png)
In the above image, using the `Straight` strategy results in the path `A-B-C-D`, causing the transition path to pass straight through the underside of the beam (**B-C** segment), inevitably leading to collision.

![CStringerReverseCurrentLink](/user_guides/images/fiberart_cstringer_reverse_current_link.png)
In the above image, using `ReverseCurrentHeadPath`, the path is `A-B-A'-C-D`. The transition path will first reverse along the placement path of the beam (**B-A'** segment) and then move to the start point of the next set of paths (**A'-C** segment).

This strategy is suitable for 90-degree and ±45-degree placement paths on rotary parts.

### Bidirectional Placement

All the strategies above are restricted by the constraint that the placement head can only perform *unidirectional placement*. If the placement head can perform **bidirectional placement**, you should use a bidirectional linking strategy, which reverses the next set of placement paths. Generally, this makes the endpoint of the previous set and the start point of the next set close enough in spatial position to connect with a straight line.

![CStringReverseNextLink](/user_guides/images/fiberart_cstringer_reverse_next_link.png)

In bidirectional placement, the path is `A-B-D-C`, the transition path is `B-D`. The original direction of the next path would have been `C-D`, but it is reversed to `D-C`, thereby achieving bidirectional placement.

#### ReverseNextHeadPath

Reverses the next path and connects the two endpoints with a straight line.

#### ReverseNextHeadPathJointSpaceLink

Similar to `ReverseNextHeadPath`, but the transition path is generated in joint space.

Using bidirectional placement can improve efficiency, but the placement equipment must have corresponding functions and requires high motion precision.

## Parameter Descriptions

:::note
Parameters are stored internally in meters (m) and radians; length and angle editors in the parameter panel follow the unit settings in the status bar (millimeters and degrees by default) and show the current unit next to the field.
:::

### Material
- Prepreg Width: The width of the prepreg (Tow), a typical value is 0.0064m (1/4 inch);
- Prepreg Thickness: The thickness of the prepreg;
- Minimum Steering Radius: The minimum steering radius for prepreg placement in plane bending;

### Placement Head
- Maximum Number of Tows: The maximum number of prepreg tows that the placement head can place in one course, typical values are 4, 8, 16, 32, etc.;
- Restart Distance is the calibrated physical feed distance. Set it separately for odd and even channels. See [Range Definitions](#range-definition).
- Cutting Distance: See [Range Definitions](#range-definition)
- Minimum Placement Distance: The shortest prepreg tow length the placement head can place, usually close to the restart and cutting distances;
- Roller Radius: The radius of the placement head roller;
- Maximum Roller Deformation: The maximum deformation of the placement head roller;

### Planner
- Planned Number of Tows: The number of prepreg tows planned for each course;

- Planning Method: The current methods are `FixedAngle`, `Natural`, `Parallel`, `Slicing`, `FixedAngle_Parallel`, and `Natural_Parallel`. Combination methods combine two strategies for initial-reference-curve or subsequent-course calculations.

- Variable Angle: When enabled, the layup angle is calculated along the path from a variable-angle function instead of a single constant value. Confirm the function inputs, return units, and valid range before editing it.

:::caution[Attention]
**Planned Number of Tows** must be less than or equal to **Maximum Number of Tows** of the placement head.
:::

- Lead Distance: See [Range Definitions](#range-definition)
- Lag Distance: See [Range Definitions](#range-definition)
- Lift Distance: See [Range Definitions](#range-definition)
- Minimum Gap Length: The minimum distance between two adjacent segments of a prepreg tow; segments closer than this distance will be merged to avoid frequent cutting and restarting.
- Restart/Cutting Speed Control Range: See [Range Definitions](#range-definition)
- Overlap: The overlap method for adjacent courses;
    - No: Overlap is not allowed; adjacent courses will not overlap, but gaps may be larger.
    - Half: Half-overlap; adjacent boundary tows are allowed to overlap until the overlap distance exceeds half the width of the tow.
    - Full: Full-overlap; adjacent boundary tows are allowed to overlap until the overlap distance exceeds the width of the tow.
    - Ignore: Adjacent boundary tow overlap is not calculated; only the placement area boundary is used for trimming.
- Minimum Path Extension Strategy: When calculating trajectories in 45-degree directions at corners, the length of the tow within the boundary often fails to reach the minimum placement distance. In such cases, the tow needs to be extended:
    - Symmetric: Symmetrical extension at both ends, this is the default option.
    ![Symmetric Extension](/user_guides/images/symmetric_extend_policy.png)

    - Backward: Extension in the opposite direction of the trajectory.
    ![Backward Extension](/user_guides/images/backward_extend_policy.png)

    - Forward: Extension in the direction of the trajectory.
    ![Forward Extension](/user_guides/images/forward_extend_policy.png) 

- Trajectory Direction Error: When planning with a fixed angle algorithm, the range within which the path direction is allowed to deviate from the given direction, allowing some paths to directly use the offset algorithm to reduce gaps and overlaps.
- Adjacent Course Gap: The gap between two adjacent sets of prepreg tows.

:::note
Theoretically, adjacent courses are right next to each other, but introducing a small gap helps implement different overlap strategies. This gap is usually small enough (e.g., 0.1mm) that it won't cause defects in the actual layup.
:::

- Guide Curve Algorithm: How local fiber directions are blended when several guide curves exist; **Weighted** (default) weights by distance, while **Nearest** follows the nearest guide curve.
- Guide Curve as IRC: With a single guide curve, use it directly as the initial reference curve.
- Guide Curve Min Weight / Guide Curve Max Weight: Lower and upper weight limits for distant/nearby guide curves in the weighted algorithm.
- Trimming New Course with Left Boundary: Whether to calculate the intersection points between the newly planned ply course and the left boundary of the ply. If it's certain there are no intersection points, this can be set to false to speed up calculations.
- Trimming New Course with Right Boundary: Whether to calculate the intersection points between the newly planned ply course and the right boundary of the ply.
- Planned Course Trim Mode: How a candidate tow segment is tested against already planned courses:
    - Course Coverage (default): intersect with the closed outer contours of planned courses and classify by the per-face course index; supports multiple regions and complex contours.
    - Boundary Orientation (15 Samples): intersect with the open left/right ply boundaries and classify with 15 orientation samples.
- Show Reference Curve for Each Course: During planning, display the reference centerline of each prepreg course in real-time.
- Show Reference Curve for Each Tow: During planning, display the reference lines for the boundaries and centerline of each prepreg tow in real-time.

### Post-processing

These parameters live in the **Post Processing** group of the ply parameter editor. Groups are collapsible and some fields appear only for the relevant options.

- Link Path Policy: Transition strategy between adjacent courses of the same ply, see [Path Linking Strategy](#link-path-policy).
- Next Layer Link Path Policy: Transition strategy between the last course of one ply and the first course of the next ply.
- Envelope Node: Scene node required when a link policy uses the envelope; set it again after the envelope node is modified.
- Transverse Layup Direction: Whether to place from left to right or right to left when generating a transition path.
- Longitudinal Layup Direction: Whether to reverse the planned placement path direction.
- Restart Mode: How restart feed is delivered at course start:
    - Dynamic (default): the head keeps moving while feeding and the pre-feed distance is ignored;
    - Stationary: the head stops at course start and pre-feeds up to the pre-feed ratio at the restart speed; the remainder is fed while moving;
    - Transit Pre-Feed: the pre-feed is delivered preferentially along the preceding continuous linear transit (link and approach segments), capped by the restart speed; any remainder is fed while stationary at course start and the rest while moving.
- **Restart Speed** is the TCP linear speed in the restart region (3-6, 7-9), in m/s, and the upper limit for the feed speed during pre-feed.
- **Restart Speed Ratio** is the feed motor's linear speed divided by TCP path speed. The editor accepts 1% to 100%, with a default of 100%. For example, a calibrated feed distance of 100 mm at 80% requires about 125 mm of TCP travel before the ply boundary. Export again after changing the ratio to recalculate the restart, contact, and ramp positions.
- **Pre-Feed Ratio** is the maximum fraction of each channel's restart distance fed before the moving restart, 0% to 100%, default 80%. It is shown and effective only in **Stationary** or **Transit Pre-Feed** mode; there is no separate pre-feed speed parameter.
- Open reference curves extrapolate restart points and ramp pivots along the endpoint tangent. On closed reference curves, the restart advance must fit within one lap. Restart intervals for adjacent segments on the same channel must stay separate.
- Placement Speed: The linear speed of the placement head during normal placement, m/s;
- Idle Speed: The linear speed of the placement head during transition trajectories, m/s;
- Heat On Offset Distance: The offset of the heat-on command relative to the first start boundary; positive values delay heat-on, negative values advance it.
- Heat Off Offset Distance: The offset of the heat-off command relative to the last end boundary; positive values delay heat-off, negative values advance it.
- Adjacent Points Distance: The sampling interval on the placement path;
- Ramp End to Boundary Distance: The distance from the ramp end to the boundary;
- Ramp Restart Path Angle: The ramp restart path angle;
- Invert Normal: Invert the normal direction of the points.
- Normal Algorithm: The algorithm used to calculate the normal of path points, supporting `Approximate` and `Exact`;
- Compute Intersection Angle: Whether to calculate the intersection angle between the path and the boundary;
- Smooth Normal: Whether to smooth the normal of path points;
- Smoothness Iterations for Transition Path: The number of second-order Bézier smoothing operations performed on the transition path. Higher values result in smoother transition paths, thereby improving robot motion performance.

### Advanced Parameters

:::caution[Attention]
The following parameters are either infrequently used or not recommended for modification by general users (unless you precisely understand the meaning of the parameter).
:::

- Positional Accuracy: The minimum distance between two spatial points; below this value, two spatial points are considered identical.
- Positional Accuracy (Orientation): The accuracy range for determining whether orientations are the same.
- 3D Path Intersection Accuracy: Calculation accuracy for the intersection points of two spatial paths.
- 2D Path Intersection Accuracy: Calculation accuracy for the intersection points of two planar paths.
- Minimum Distance between Adjacent Intersections: The minimum distance between two adjacent intersection points; below this value, they are considered identical. Setting this value reasonably can improve planning accuracy.
- Minimum Length of Intersecting Curves: When two curves intersect, they are subdivided; this is the minimum length of the subdivided curves.
- Reference Line Step: Sampling step on the existing boundary when calculating the reference line.
- Initial Reference Line Max Length: The maximum length of the initial reference line. If the reference line is found not to extend out of the boundary, this value can be increased.
- Crop Reference Curve: When on (default), pre-crop the reference curve against the ply boundaries before offsetting; when off, keep the full reference curve and still trim individual tows against the ply boundaries.
- Orthogonal Curve Algorithm: Method for calculating a curve at a point on a curve within a surface that is orthogonal to (perpendicular to) the tangent direction at that point:
    * TracingGeodesic: Natural curve method.
    * FixedAngleGeodesic: Fixed angle method.
    * OrthogonalPlaneSection: Calculated from the intersection of the normal plane and the surface.

- 3D Path Intersection Algorithm: Method for calculating intersections of curves within a surface:
    - Project: Projection calculation.
    - Project AABB Test: Projection calculation accelerated with bounding boxes.
    - Direct: Direct calculation.
    - Direct AABB Test: Direct calculation accelerated with bounding boxes.
    - Intrinsic Face (default): Intersect directly in the local coordinates of mesh triangles, without global parameterization.

- Curve Offset Step: Interval of sampling points during curve offsetting.
- Max Extension after Offset: The maximum extension length at both ends after curve offsetting.
- Max Single Offset Distance: The maximum offset amount along the orthogonal curve in one pass; using a smaller value can avoid self-intersection problems in the offset curve.
- Max Orthogonal Curve Length: The maximum length of the orthogonal curve when calculating the next reference line, in units of the width of one course of tows.

## How to Modify Ply Parameters {#how-to-modify-ply-parameters}

The ply parameter editor is embedded directly in the node property panel and no longer opens separately:

- Double-click a ply node in the scene tree and open the **Ply Parameters** group; it is expanded by default and divided into collapsible subgroups for Material, Placement Head, Planner, Post Processing, and Advanced Parameters.
- Double-click a laminate node; its property panel contains the same **Ply Parameters** group, which edits the shared parameters of the whole laminate.
- You can also right-click a ply and choose "Node Operation/Modify Parameters", or click **Modify Ply Parameters** in the planner, to reach the same editor.

When there are many fields, use **ExpandAll** / **CollapseAll** in the context menu. The context menu also offers **Save**, **Reset**, **Import**, and **Export**:

- **Save** stores the current effective parameters as user defaults (`Parameters/PlyParametersUser.json`) for new plies; edits are applied to the current node immediately;
- **Reset** clears all overrides and restores inheritance when the ply belongs to a laminate, otherwise it restores the built-in defaults;
- **Import/Export** exchange parameter sets as JSON files.

## Parameter Inheritance

A laminate stores a complete set of shared parameters, and its plies inherit them by default:

- Inherited values are shown in gray in the ply property panel. Editing a field makes it an override of that ply: the color returns to normal and a **Reset to Inherit** button appears;
- Click **Reset to Inherit** next to a field, or choose **Reset to Inherit** in the context menu, to clear the overrides of a group;
- Editing parameters in the laminate property panel immediately affects every ply that has not overridden that field; plies with overrides keep their own values;
- A ply that is not inside a laminate takes its parameters directly from the built-in defaults and has no inheritance.

Inheritance lets all plies of one laminate share material, head, post-processing, and advanced parameters while only individual plies override differences such as angle or boundary.

## Notes

The planner supports step-by-step computation to the left or right and stopping after the current course. This is useful for checking boundaries, gaps, and overlaps one course at a time. Recreate the planner and recompute after changing ply parameters or a variable-angle function; do not treat old courses as results for the new settings.
