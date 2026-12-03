// Exponent of the superellipse used for rounded corners: |x|^n + |y|^n = r^n.
// 2 is a regular circular arc; higher values give "squircle" corners.
uniform float niri_corner_exponent;

float niri_rounding_alpha(vec2 coords, vec2 size, vec4 corner_radius) {
    vec2 center;
    float radius;

    if (coords.x < corner_radius.x && coords.y < corner_radius.x) {
        radius = corner_radius.x;
        center = vec2(radius, radius);
    } else if (size.x - corner_radius.y < coords.x && coords.y < corner_radius.y) {
        radius = corner_radius.y;
        center = vec2(size.x - radius, radius);
    } else if (size.x - corner_radius.z < coords.x && size.y - corner_radius.z < coords.y) {
        radius = corner_radius.z;
        center = vec2(size.x - radius, size.y - radius);
    } else if (coords.x < corner_radius.w && size.y - corner_radius.w < coords.y) {
        radius = corner_radius.w;
        center = vec2(radius, size.y - radius);
    } else {
        return 1.0;
    }

    // Signed distance to the corner curve, in logical pixels.
    float signed_dist;

    float n = niri_corner_exponent;
    if (n == 2.0 || n < 1.0) {
        // Regular circular corner. Also the fallback when the uniform is unset.
        signed_dist = distance(coords, center) - radius;
    } else {
        // Superellipse corner. Work in units of the radius so that the powers stay in range.
        vec2 u = abs(coords - center) / radius;
        float m = max(u.x, u.y);
        if (m < 0.0001) {
            return 1.0;
        }

        // n-norm of u, computed relative to the larger component for numerical stability.
        float q = min(u.x, u.y) / m;
        float norm = m * pow(1.0 + pow(q, n), 1.0 / n);

        // The norm is not a real distance: away from the axes it changes slower or faster than
        // one unit per unit travelled. Divide by the gradient length to get a good approximation
        // of the distance near the curve, which keeps the anti-aliasing one pixel wide.
        vec2 grad = pow(u / norm, vec2(n - 1.0));
        signed_dist = (norm - 1.0) * radius / max(length(grad), 0.0001);
    }

    // Manual smoothstep() between -half_px and +half_px
    // to avoid a division in clamp().
    float t = clamp(signed_dist * niri_scale + 0.5, 0.0, 1.0);
    return 1.0 - t * t * (3.0 - 2.0 * t);
}
