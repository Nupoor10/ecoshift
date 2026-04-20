import { supabase } from './supabase'

export async function saveFootprint(userId, scores, totalKg, completedCats) {
    await supabase.from('footprints').upsert({
        user_id: userId,
        scores,
        total_kg: totalKg,
        completed_cats: completedCats,
    })
}

export async function commitFixDB(userId, change) {
    const { error } = await supabase.from('committed_fixes').insert({
        user_id: userId,
        cat_id: change.catId,
        fix_idx: change.idx,
        title: change.title,
        icon: change.icon,
        saving: change.saving,
        effort: change.effort,
        cat_name: change.cat,
    })
    return !error
}

export async function saveCheckin(userId, date, fixIds, pointsEarned) {
    const { error } = await supabase.from('checkins').upsert(
        { user_id: userId, date, fix_ids: fixIds, points_earned: pointsEarned },
        { onConflict: 'user_id,date' }
    )
    return !error
}

export async function addPoints(userId, amount) {
    // Use Supabase RPC to atomically increment
    await supabase.rpc('increment_points', { uid: userId, amount })
}


export async function ensureProfile(user) {
    await supabase.from('profiles').upsert({
        id: user.id,
        email: user.email,
    })
}

// ── Food miles history ────────────────────────────────────

export async function saveFoodMilesResult(userId, recipeName, ingredients) {
    const totalKm  = Math.round(ingredients.reduce((s, i) => s + i.km, 0))
    const totalCo2 = ingredients.reduce((s, i) => s + i.co2, 0).toFixed(2)
    await supabase.from('food_miles_history').insert({
        user_id:     userId,
        recipe_name: recipeName,
        ingredients,
        total_km:    totalKm,
        total_co2:   totalCo2,
    })
}

export async function loadFoodMilesHistory(userId) {
    const { data } = await supabase
        .from('food_miles_history')
        .select('recipe_name, ingredients, total_km, total_co2, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10)
    return data || []
}

// ── Personalised tips ─────────────────────────────────────

export async function savePersonalisedTips(userId, catId, tips) {
    await supabase.from('personalised_tips').upsert({
        user_id: userId,
        cat_id:  catId,
        tips,
    }, { onConflict: 'user_id,cat_id' })
}

export async function loadPersonalisedTips(userId, catId) {
    const { data } = await supabase
        .from('personalised_tips')
        .select('tips')
        .eq('user_id', userId)
        .eq('cat_id', catId)
        .limit(1)

    return data?.[0]?.tips || null
}
